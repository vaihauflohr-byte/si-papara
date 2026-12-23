/* =====================================================================
   Atelier schémas — l'AUTOMATE PROGRAMMABLE (API) : variables, Ladder, GRAFCET, logigramme (FBD), texte structuré (ST)
   (aucun accès à la page : marche aussi dans Node)
   - adresses à la manière d'un M221 : %I0.0…%I0.7 (entrées ; jusqu'à %I0.11 sur le module logique à 12 entrées, comme le
     Zelio SR1A201BD de la station de pompage, où %I0.0…%I0.11 sont ses bornes I1…I9, IA, IB, IC ; jusqu'à %I0.15 sur le TSX 37
     de la salle de spectacle 3SA), %Q0.0…%Q0.7 (sorties à relais ; jusqu'à %Q0.11 sur le TSX 37),
     %QW0 (sortie analogique 0-10 V, borne AQ0), %M0…%M63 (bits internes), %TM0…%TM15 (temporisations),
     %C0…%C15 (compteurs), %X0…%X99 (étapes du GRAFCET), %MW0…%MW511 (mots : des nombres entiers de −32768 à 32767,
     écrits en texte structuré ; le pupitre opérateur en écrit certains), %IW0.0…%IW0.7 et %IW3.0…%IW3.3 (entrées
     analogiques : le TSX 37 lit sur %IW3.0 un transmetteur 4-20 mA, de 0 à 10000) ;
   - les mnémoniques (S1, dcy, KM1…) remplacent les adresses dans le programme ;
   - Ladder : des réseaux de 5 colonnes de contacts et une colonne de sorties, lus de gauche à droite ;
     une liaison verticale réunit deux lignes (OU). Une ligne qui a une sortie est reliée à sa sortie
     après son dernier élément ;
   - GRAFCET (IEC 60848) : étapes, transitions, réceptivités (· + / ↑ ↓ t/X2/3s), actions continues,
     conditionnelles, mémorisées à l'activation (S, R), comptage, consigne analogique ;
   - un cycle : lire les entrées, exécuter le programme, écrire les sorties. scan() recommence tant que
     quelque chose change (des cycles très rapides, au même instant).
   ===================================================================== */
(function (g) {
  "use strict";
  const NE = 16, NS = 12, NMW = 512, NM = 64, NTM = 16, NCP = 16, NX = 100, COLS = 5, LIGNES_MAX = 8, EPS = 1e-6;

  /* ---------- les adresses ---------- */
  function canon(s) {
    const t = String(s == null ? "" : s).trim().replace(/\s+/g, "").toUpperCase();
    let m;
    if ((m = /^%?I0\.(\d{1,2})$/.exec(t)) && +m[1] < NE && String(+m[1]) === m[1]) return "%I0." + m[1];
    if ((m = /^%?Q0\.(\d{1,2})$/.exec(t)) && +m[1] < NS && String(+m[1]) === m[1]) return "%Q0." + m[1];
    if ((m = /^%?MW(\d{1,3})$/.exec(t)) && +m[1] < NMW) return "%MW" + +m[1];
    if ((m = /^%?IW([03])\.(\d)$/.exec(t)) && +m[2] < (m[1] === "0" ? 8 : 4)) return "%IW" + m[1] + "." + m[2];
    if ((m = /^%?M(\d{1,2})$/.exec(t)) && +m[1] < NM) return "%M" + +m[1];
    if ((m = /^%?X(\d{1,2})$/.exec(t))) return "%X" + +m[1];
    if ((m = /^%?TM(\d{1,2})(\.Q)?$/.exec(t)) && +m[1] < NTM) return "%TM" + +m[1];
    if ((m = /^%?C(\d{1,2})(\.D)?$/.exec(t)) && +m[1] < NCP) return "%C" + +m[1];
    if ((m = /^%?C(\d{1,2})\.V$/.exec(t)) && +m[1] < NCP) return "%C" + +m[1] + ".V";
    if (/^(%?QW0(\.0)?|AQ0)$/.test(t)) return "%QW0";
    if (t === "%S6") return "%S6";   // bit système : horloge 1 s (toujours écrit avec %, « S6 » reste un nom de bouton)
    return null;
  }
  const sorteAdr = (a) => (!a ? "" : /^%IW/.test(a) ? "IW" : /^%I/.test(a) ? "I" : /^%QW/.test(a) ? "QW" : /^%Q/.test(a) ? "Q" : /^%MW/.test(a) ? "MW" : /^%M/.test(a) ? "M" : /^%X/.test(a) ? "X" : /^%TM/.test(a) ? "TM" : /^%S/.test(a) ? "S" : /\.V$/.test(a) ? "CV" : /^%C/.test(a) ? "C" : "");
  const numAdr = (a) => { const m = /(\d+)(?:\.V)?$/.exec(a || ""); return m ? +m[1] : -1; };
  const RE_NOM = /^[A-Za-z_À-ÿ][A-Za-z0-9_À-ÿ]{0,15}$/;
  const MOTS = new Set(["et", "ou", "non", "and", "or", "not", "t"]);
  const MOTS_NEUFS = new Set(["if", "then", "else", "elsif", "end_if", "xor", "mod", "true", "false", "ton", "tof", "ctu", "re", "fe"]);   // refusés pour un nouveau nom seulement
  /* un mnémonique : lettres et chiffres, sans espace, qui ne ressemble pas à une adresse */
  function nomValide(n, neuf) { const s = String(n == null ? "" : n).trim(), m = s.toLowerCase(); return RE_NOM.test(s) && !MOTS.has(m) && !(neuf && MOTS_NEUFS.has(m)) && !canon(s) ? s : ""; }
  // pourquoi un nom est refusé, en clair
  function pourquoiPas(n) {
    const s = String(n == null ? "" : n).trim();
    return canon(s) ? "ressemble à une adresse : choisis un autre nom." : MOTS.has(s.toLowerCase()) || MOTS_NEUFS.has(s.toLowerCase()) ? "est un mot du langage : choisis un autre nom." : /^\d/.test(s) ? "commence par un chiffre : un nom commence par une lettre."
      : /\s/.test(s) ? "contient un espace : écris « _ » à la place." : s.length > 16 ? "est trop long : 16 signes au plus." : "contient un signe refusé : lettres, chiffres et _ seulement.";
  }
  function tableInverse(noms) { const m = new Map(); for (const a of Object.keys(noms || {})) m.set(String(noms[a]).toLowerCase(), a); return m; }
  function resoudre(txt, inv) {
    const s = String(txt == null ? "" : txt).trim(); if (!s) return null;
    if (s[0] === "%") return canon(s);
    const a = inv && inv.get(s.toLowerCase()); if (a) return a;
    return canon(s);
  }
  /* toutes les adresses, dans l'ordre de la table des mnémoniques */
  function adresses(ne, ns) {   // ne, ns : le nombre d'entrées et de sorties de l'automate (8 et 8 ; 12 entrées pour le module logique, 16 et 12 pour le TSX 37)
    const L = [];
    for (let k = 0; k < Math.min(NE, ne || 8); k++) L.push("%I0." + k);
    for (let k = 0; k < Math.min(NS, ns || 8); k++) L.push("%Q0." + k);
    L.push("%QW0");
    for (let k = 0; k < 16; k++) L.push("%M" + k);
    for (let k = 0; k < 8; k++) L.push("%TM" + k);
    for (let k = 0; k < 8; k++) L.push("%C" + k);
    return L;
  }

  /* ---------- le programme : forme par défaut et lecture sûre ---------- */
  const txt = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u001f<>]/g, "").slice(0, max);
  const note = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, "").slice(0, max);   // un commentaire garde ses « < » et « > » (« θ > 20 °C ») : il est toujours affiché par esc()
  const texteExpr = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, "").slice(0, max);   // les réceptivités gardent < et > (comparaisons)
  const nombre = (v, a, b, d) => { const x = Number(String(v == null ? "" : v).replace(",", ".")); return Number.isFinite(x) && String(v).trim() !== "" ? Math.max(a, Math.min(b, x)) : d; };
  const T_CASE = new Set(["f", "no", "nf", "p", "n"]);
  const T_SORTIE = new Set(["bob", "s", "r", "ton", "tof", "ctu", "ana"]);
  const T_ACTION = new Set(["n", "s", "r", "ana", "inc"]);
  const ligneVide = () => ({ c: [null, null, null, null, null], s: null });
  function reseauVide(n) { const l = []; for (let i = 0; i < (n || 1); i++) l.push(ligneVide()); return { com: "", l, v: l.slice(1).map(() => []) }; }
  function progDefaut() { return { lang: "ladder", noms: {}, ladder: [reseauVide()], grafcet: { etapes: [{ n: 0, init: true, com: "", actions: [] }], transitions: [] }, fbd: [reseauVideF()], st: "" }; }
  /* ---------- Logigramme (FBD) : des réseaux en arbre de blocs, de gauche à droite, vers une sortie ----------
     un bloc : { t, a: [entrées] } ; une entrée vide vaut null. var : une variable (n : entrée inversée, le petit rond) ;
     cmp : la valeur d'un compteur (ou la consigne) comparée à un nombre ; ton, tof : une temporisation %TMk (p en s) ;
     ctu : un compteur %Ck (entrées : comptage, remise à zéro ; p : la valeur à atteindre). */
  const BLOCS = {
    var: { e: [0, 0] }, cmp: { e: [0, 0] }, et: { e: [2, 4] }, ou: { e: [2, 4] }, xor: { e: [2, 2] }, non: { e: [1, 1] },
    fm: { e: [1, 1] }, fd: { e: [1, 1] }, sr: { e: [2, 2] }, rs: { e: [2, 2] }, ton: { e: [1, 1] }, tof: { e: [1, 1] }, ctu: { e: [2, 2] }
  };
  const OPS_CMP = new Set(["=", "<>", "<", ">", "<=", ">="]);
  const T_SORTIE_F = new Set(["bob", "s", "r", "ana"]);
  const PROF_MAX = 7, BLOCS_MAX = 40;
  function validerBloc(b, prof, compte) {
    if (!b || typeof b !== "object" || !BLOCS[b.t] || prof > PROF_MAX || ++compte.n > BLOCS_MAX) return null;
    const o = { t: b.t };
    if (b.t === "var") { o.v = txt(b.v, 16); if (b.n) o.n = 1; return o; }
    if (b.t === "cmp") { o.v = txt(b.v, 16); o.op = OPS_CMP.has(b.op) ? b.op : ">="; o.x = nombre(b.x, -99999, 99999, 0); return o; }
    const [mn, mx] = BLOCS[b.t].e, src = Array.isArray(b.a) ? b.a : [];
    o.a = [];
    for (let i = 0; i < Math.max(mn, Math.min(mx, src.length)); i++) o.a.push(validerBloc(src[i], prof + 1, compte));
    if (b.t === "ton" || b.t === "tof") { o.v = txt(b.v, 16); o.p = Math.round(nombre(b.p, 0.1, 3600, 3) * 10) / 10; }
    if (b.t === "ctu") { o.v = txt(b.v, 16); o.p = Math.round(nombre(b.p, 1, 9999, 3)); }
    return o;
  }
  function validerSortieF(s) {
    const o = { t: s && T_SORTIE_F.has(s.t) ? s.t : "bob", v: txt(s && s.v, 16) };
    if (o.t === "ana") { o.x = Math.round(nombre(s.x, 0, 10, 5) * 100) / 100; if (!o.v) o.v = "%QW0"; }
    return o;
  }
  const reseauVideF = () => ({ com: "", s: { t: "bob", v: "" }, e: null });
  /* ---------- Texte structuré : le texte, tel que l'élève l'écrit (lu à la compilation) ---------- */
  const texteST = (v) => String(v == null ? "" : v).replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b-\u001f]/g, "").slice(0, 12000);   // 12000 (4 décembre) : le programme du Ciné 3S en fait 6500
  function validerCase(c) {
    if (!c || typeof c !== "object" || !T_CASE.has(c.t)) return null;
    if (c.t === "f") return c.a ? { t: "f", a: 1 } : { t: "f" };
    return { t: c.t, v: txt(c.v, 16) };
  }
  function validerSortie(s) {
    if (!s || typeof s !== "object" || !T_SORTIE.has(s.t)) return null;
    const o = { t: s.t, v: txt(s.v, 16) };
    if (s.t === "ton" || s.t === "tof") o.p = Math.round(nombre(s.p, 0.1, 3600, 3) * 10) / 10;
    if (s.t === "ctu") o.p = Math.round(nombre(s.p, 1, 9999, 3));
    if (s.t === "ana") { o.x = Math.round(nombre(s.x, 0, 10, 5) * 100) / 100; if (!o.v) o.v = "%QW0"; }
    return o;
  }
  function listeEtapes(x) {
    const src = Array.isArray(x) ? x : String(x == null ? "" : x).split(/[\s,;]+/);
    const L = [];
    for (const v of src) { const s = String(v).trim().replace(/^%?X/i, ""); if (s === "") continue; const n = Math.round(Number(s)); if (n >= 0 && n < NX && L.indexOf(n) < 0) L.push(n); }
    return L.slice(0, 12);
  }
  function validerAction(a) {
    if (!a || typeof a !== "object") return null;
    const t = T_ACTION.has(a.t) ? a.t : "n";
    const o = { t, v: txt(a.v, 16) };
    if (t === "ana") { o.x = Math.round(nombre(a.x, 0, 10, 5) * 100) / 100; if (!o.v) o.v = "%QW0"; }
    if (a.si) o.si = texteExpr(a.si, 60);
    return o;
  }
  function validerProg(o) {
    const P = progDefaut();
    if (!o || typeof o !== "object") return P;
    P.lang = ["grafcet", "fbd", "st"].indexOf(o.lang) >= 0 ? o.lang : "ladder";
    if (o.noms && typeof o.noms === "object") {
      const pris = new Set();
      for (const k of Object.keys(o.noms).slice(0, 200)) {
        const a = canon(k), n = nomValide(o.noms[k]);
        if (a && n && !pris.has(n.toLowerCase())) { P.noms[a] = n; pris.add(n.toLowerCase()); }
      }
    }
    if (Array.isArray(o.ladder)) {
      const L = [];
      for (const R of o.ladder.slice(0, 40)) {
        if (!R || !Array.isArray(R.l) || !R.l.length) continue;
        const l = R.l.slice(0, LIGNES_MAX).map((li) => ({ c: [0, 1, 2, 3, 4].map((i) => validerCase(li && Array.isArray(li.c) ? li.c[i] : null)), s: validerSortie(li && li.s) }));
        const v = [];
        for (let i = 0; i + 1 < l.length; i++) {
          const src = Array.isArray(R.v) && Array.isArray(R.v[i]) ? R.v[i] : [];
          v.push([...new Set(src.map((b) => Math.round(Number(b))).filter((b) => b >= 1 && b <= COLS))].sort((a, b) => a - b));
        }
        L.push({ com: note(R.com, 60), l, v });
      }
      if (L.length) P.ladder = L;
    }
    if (o.grafcet && typeof o.grafcet === "object") {
      const E = [], vus = new Set();
      for (const e of (Array.isArray(o.grafcet.etapes) ? o.grafcet.etapes : []).slice(0, 60)) {
        if (!e) continue;
        const n = Math.round(Number(e.n)); if (!(n >= 0 && n < NX) || vus.has(n)) continue; vus.add(n);
        E.push({ n, init: !!e.init, com: note(e.com, 40), actions: (Array.isArray(e.actions) ? e.actions : []).slice(0, 8).map(validerAction).filter(Boolean) });
      }
      const T = [];
      for (const t of (Array.isArray(o.grafcet.transitions) ? o.grafcet.transitions : []).slice(0, 80)) if (t) T.push({ de: listeEtapes(t.de), vers: listeEtapes(t.vers), r: texteExpr(t.r, 80) });
      if (E.length) P.grafcet = { etapes: E, transitions: T };
    }
    if (Array.isArray(o.fbd)) {
      const L = o.fbd.slice(0, 40).filter((R) => R && typeof R === "object").map((R) => ({ com: note(R.com, 60), s: validerSortieF(R.s), e: validerBloc(R.e, 0, { n: 0 }) }));
      if (L.length) P.fbd = L;
    }
    if (o.st != null) P.st = texteST(o.st);
    // l'afficheur d'un module logique (comme les blocs texte du Zelio de la station, 3 décembre) : des lignes de 16 caractères,
    // chacune affichée quand une de ses étapes X est active (la première qui l'est) ; une ligne sans étape : l'écran par défaut
    if (Array.isArray(o.afficheur)) {
      const A = o.afficheur.slice(0, 8).filter((l) => l && typeof l === "object").map((l) => {
        const X = Array.isArray(l.X) ? [...new Set(l.X.map((n) => Math.round(Number(n))).filter((n) => n >= 0 && n < NX))].slice(0, 8) : [];
        return { X, t: txt(l.t, 16) };
      }).filter((l) => l.t);
      if (A.length) P.afficheur = A;
    }
    return P;
  }
  // le texte de l'afficheur, d'après les étapes actives (vide s'il n'y a pas d'afficheur)
  function texteAfficheur(P, X) {
    const A = P && Array.isArray(P.afficheur) ? P.afficheur : [], act = new Set(X || []);
    const l = A.find((x) => x.X.length && x.X.some((n) => act.has(n))) || A.find((x) => !x.X.length);
    return l ? l.t : "";
  }

  /* ---------- les réceptivités (et les conditions d'actions) ----------
     a · b (ou a.b, a*b, a et b) ; a + b (ou a ou b) ; /a (ou !a, non a, a̅) ; ↑a (ou ^a) ; ↓a ;
     t/X2/3s ou 3s/X2 ; X2 ; %C0.V >= 3 ; 1 (toujours vraie) ; parenthèses. */
  function duree(v, u) { const x = Number(String(v).replace(",", ".")); const k = !u ? 1000 : /^ms$/i.test(u) ? 1 : /^min$/i.test(u) ? 60000 : 1000; return Math.round(x * k); }
  function erreur(t) { const e = new Error(t); e.recept = true; return e; }
  function lexer(src) {
    const s = String(src == null ? "" : src), T = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      const r = s.slice(i);
      let m;
      if ((m = /^t\s*\/\s*%?X?(\d{1,2})\s*\/\s*(\d+(?:[.,]\d+)?)\s*(ms|s|min)?(?![A-Za-z0-9_])/i.exec(r))) { T.push({ k: "tempo", n: +m[1], d: duree(m[2], m[3]) }); i += m[0].length; continue; }
      if ((m = /^(\d+(?:[.,]\d+)?)\s*(ms|s|min)\s*\/\s*%?X(\d{1,2})(?![0-9])/i.exec(r))) { T.push({ k: "tempo", n: +m[3], d: duree(m[1], m[2]) }); i += m[0].length; continue; }
      if ((m = /^(<=|>=|<>|!=|=|<|>|≤|≥|≠)/.exec(r))) {
        if (!T.length && m[0] === "=") { i++; continue; }   // « = 1 » : la notation de la réceptivité toujours vraie
        T.push({ k: "cmp", op: { "≤": "<=", "≥": ">=", "≠": "<>", "!=": "<>" }[m[0]] || m[0] }); i += m[0].length; continue;
      }
      if (c === "(" || c === ")") { T.push({ k: c }); i++; continue; }
      if (".·*&∙⋅".indexOf(c) >= 0) { T.push({ k: "et" }); i++; continue; }
      if ("+|".indexOf(c) >= 0) { T.push({ k: "ou" }); i++; continue; }
      if ("/!¬~".indexOf(c) >= 0) { T.push({ k: "non" }); i++; continue; }
      if ("↑^".indexOf(c) >= 0) { T.push({ k: "fm" }); i++; continue; }
      if (c === "↓") { T.push({ k: "fd" }); i++; continue; }
      if ((m = /^\d+(?:[.,]\d+)?/.exec(r)) && !/^[A-Za-z_]/.test(r.slice(m[0].length))) { T.push({ k: "nb", v: Number(m[0].replace(",", ".")) }); i += m[0].length; continue; }
      if ((m = /^%?[A-Za-z_À-ÿ][A-Za-z0-9_À-ÿ]*/.exec(r))) {
        let w = m[0], j = i + w.length;
        const suite = s.slice(j);
        let m2;
        if (/^%?I0$/i.test(w) && (m2 = /^\.(1[0-5]|[0-9])(?![0-9])/.exec(suite))) { w += m2[0]; j += m2[0].length; }
        else if (/^%?Q0$/i.test(w) && (m2 = /^\.(1[01]|[0-9])(?![0-9])/.exec(suite))) { w += m2[0]; j += m2[0].length; }
        else if (/^%?(TM|C)\d+$/i.test(w) && (m2 = /^\.[QDV](?![A-Za-z0-9_])/i.exec(suite))) { w += m2[0]; j += m2[0].length; }
        else if (/^%?QW0$/i.test(w) && (m2 = /^\.0(?![0-9])/.exec(suite))) { w += m2[0]; j += m2[0].length; }
        else if (/^%?IW[03]$/i.test(w) && (m2 = /^\.[0-9](?![0-9])/.exec(suite))) { w += m2[0]; j += m2[0].length; }
        let barre = false;
        while (s[j] === "̅" || s[j] === "̄") { barre = !barre; j++; }
        const lw = w.toLowerCase();
        if (lw === "et" || lw === "and") T.push({ k: "et" });
        else if (lw === "ou" || lw === "or") T.push({ k: "ou" });
        else if (lw === "non" || lw === "not") T.push({ k: "non" });
        else T.push({ k: "mot", w, barre });
        i = j; continue;
      }
      throw erreur(`je ne comprends pas le signe « ${c} »`);
    }
    return T;
  }
  const NOM_TOK = { et: "·", ou: "+", non: "/", fm: "↑", fd: "↓", "(": "(", ")": ")", cmp: "comparaison" };
  function parser(src, inv) {
    const T = lexer(src);
    if (!T.length) throw erreur("elle est vide (écris 1 si elle est toujours vraie)");
    let p = 0;
    const voir = () => T[p], prendre = () => T[p++];
    const debut = (t) => t && (t.k === "mot" || t.k === "nb" || t.k === "tempo" || t.k === "non" || t.k === "fm" || t.k === "fd" || t.k === "(");
    function expr() { const L = [terme()]; while (voir() && voir().k === "ou") { prendre(); L.push(terme()); } return L.length > 1 ? { k: "ou", l: L } : L[0]; }
    function terme() {
      const L = [facteur()];
      for (;;) {
        const t = voir();
        if (t && t.k === "et") { prendre(); L.push(facteur()); continue; }
        if (debut(t)) throw erreur("il manque un signe · (ET) ou + (OU) entre deux variables");
        break;
      }
      return L.length > 1 ? { k: "et", l: L } : L[0];
    }
    function facteur() {
      const t = voir();
      if (!t) throw erreur("elle finit trop tôt");
      if (t.k === "non") { prendre(); return { k: "non", e: facteur() }; }
      if (t.k === "fm" || t.k === "fd") {
        prendre(); const a = atome();
        if (a.k !== "var") throw erreur(`${t.k === "fm" ? "↑" : "↓"} (front) se met devant une variable : ↑a`);
        return { k: t.k, a: a.a };
      }
      if (t.k === "(") { prendre(); const e = expr(); if (!voir() || voir().k !== ")") throw erreur("une parenthèse n'est pas fermée"); prendre(); return e; }
      return atome();
    }
    function atome() {
      const t = prendre();
      if (!t) throw erreur("elle finit trop tôt");
      if (t.k === "tempo") return { k: "tempo", n: t.n, d: t.d };
      if (t.k === "nb") { if (t.v === 0 || t.v === 1) return { k: "cst", v: t.v === 1 }; throw erreur(`le nombre ${t.v} n'est pas une condition (écris 1 ou 0, ou compare un compteur : %C0.V >= ${t.v})`); }
      if (t.k === "mot") {
        let a = resoudre(t.w, inv);
        if (!a) throw erreur(`« ${t.w} » n'est ni une adresse (%I0.0, X2…) ni un mnémonique de la table`);
        if (voir() && voir().k === "cmp") {
          if (sorteAdr(a) === "C") a = a + ".V";
          if (!/^(CV|IW|MW)$/.test(sorteAdr(a))) throw erreur(`on ne compare qu'un nombre : la valeur d'un compteur (%C0.V), un mot (%MW10) ou une entrée analogique (%IW3.0)`);
          const op = prendre().op, n = prendre();
          if (!n || n.k !== "nb") throw erreur("il faut un nombre après la comparaison");
          return { k: "cmp", a, op, v: n.v };
        }
        const s = sorteAdr(a);
        if (/^(CV|QW|IW|MW)$/.test(s)) throw erreur(`${a} est un nombre : compare-le (${s === "MW" || s === "IW" ? a + " >= 100" : "%C0.V >= 3"})`);
        const v = { k: "var", a };
        return t.barre ? { k: "non", e: v } : v;
      }
      throw erreur(`« ${NOM_TOK[t.k] || t.k} » n'est pas à sa place`);
    }
    const e = expr();
    if (p < T.length) throw erreur(`« ${NOM_TOK[T[p].k] || T[p].w || ""} » n'est pas à sa place`);
    return e;
  }
  function parcourir(n, f) { if (!n) return; f(n); if (n.e) parcourir(n.e, f); if (n.l) for (const x of n.l) parcourir(x, f); }

  /* ---------- Texte structuré (ST, IEC 61131-3) : un sous-ensemble pour l'automate de l'atelier ----------
     instructions : x := expression ;   IF … THEN … ELSIF … THEN … ELSE … END_IF ;
       TON(%TM0, condition, T#3S) ;  TOF(%TM1, condition, T#2S) ;  CTU(%C0, comptage, remise_a_zero, 5) ;
     expressions : OR, XOR, AND (ou &), NOT, comparaisons (= <> < <= > >=), + − * /, ( ), TRUE, FALSE, nombres,
       RE(x) et FE(x) (front montant, front descendant d'une condition), variables (mnémoniques ou adresses :
       %I0.0, %Q0.0, %M0, %TM0 ou %TM0.Q, %C0 ou %C0.D (atteint), %C0.V (valeur), %QW0, %S6 ; les nombres :
       %MW0 (un mot, entier de −32768 à 32767 : on y écrit avec « := », la partie après la virgule est perdue),
       %IW3.0 (une entrée analogique, en lecture)).
     commentaires : (* … *) et // jusqu'au bout de la ligne. */
  const MOTS_ST = new Set(["IF", "THEN", "ELSIF", "ELSE", "END_IF", "AND", "OR", "XOR", "NOT", "TRUE", "FALSE", "MOD"]);
  const FONCTIONS_ST = new Set(["TON", "TOF", "CTU", "RE", "FE", "R_TRIG", "F_TRIG"]);
  // les mots qu'on écrit en français par habitude, et les signes de l'algèbre de Boole : le message dit ce qu'il faut écrire
  const FR_ST = { ET: "AND", OU: "OR", NON: "NOT", OUEX: "XOR", SI: "IF", ALORS: "THEN", SINON: "ELSE", SINONSI: "ELSIF", FINSI: "END_IF", FIN_SI: "END_IF", ENDIF: "END_IF", VRAI: "TRUE", FAUX: "FALSE" };
  const SIGNE_ST = { ".": "un ET s'écrit AND", "·": "un ET s'écrit AND", "∧": "un ET s'écrit AND", "|": "un OU s'écrit OR", "∨": "un OU s'écrit OR", "!": "un NON s'écrit NOT", "¬": "un NON s'écrit NOT", "↑": "un front montant s'écrit RE(S2)", "↓": "un front descendant s'écrit FE(S2)" };
  function erreurST(texte, ligne) { const e = new Error(texte); e.ligne = ligne; e.st = true; return e; }
  function lexST(src, noms) {   // noms : les mnémoniques de la table, en majuscules (l'un d'eux peut s'appeler « SI »)
    const s = texteST(src), T = [];
    let i = 0, ligne = 1;
    while (i < s.length) {
      const c = s[i];
      if (c === "\n") { ligne++; i++; continue; }
      if (/\s/.test(c)) { i++; continue; }
      if (s.startsWith("(*", i)) {
        const j = s.indexOf("*)", i + 2);
        if (j < 0) throw erreurST("un commentaire « (* » n'est pas fermé par « *) ».", ligne);
        for (let k = i; k < j; k++) if (s[k] === "\n") ligne++;
        i = j + 2; continue;
      }
      if (s.startsWith("//", i)) { while (i < s.length && s[i] !== "\n") i++; continue; }
      const r = s.slice(i, i + 64);
      let m;
      if ((m = /^T#((?:\d+(?:\.\d+)?(?:MS|S|M|H)_?)+)/i.exec(r))) {
        let sec = 0;
        for (const g of m[1].matchAll(/(\d+(?:\.\d+)?)(MS|S|M|H)/gi)) { const x = Number(g[1]), u = g[2].toUpperCase(); sec += u === "MS" ? x / 1000 : u === "S" ? x : u === "M" ? x * 60 : x * 3600; }
        T.push({ k: "nb", v: sec, temps: true, ligne }); i += m[0].length; continue;
      }
      if ((m = /^(:=|<=|>=|<>|=|<|>|\+|-|\*|\/|\(|\)|,|;|&|:)/.exec(r))) { T.push({ k: "op", v: m[0], ligne }); i += m[0].length; continue; }
      const avant = T.length ? T[T.length - 1] : null;
      if ((m = /^\d+,\d+/.exec(r)) && avant && avant.k === "op" && [":=", "=", "<>", "<", "<=", ">", ">=", "+", "-", "*", "/"].indexOf(avant.v) >= 0) throw erreurST(`dans le texte structuré, un nombre à virgule s'écrit avec un point : ${m[0].replace(",", ".")}.`, ligne);
      if ((m = /^\d+(?:\.\d+)?/.exec(r)) && !/^[A-Za-z_À-ÿ]/.test(r.slice(m[0].length))) { T.push({ k: "nb", v: Number(m[0]), ligne }); i += m[0].length; continue; }
      if ((m = /^%?[A-Za-z_À-ÿ][A-Za-z0-9_À-ÿ]*/.exec(r))) {
        let w = m[0], j = i + w.length, m2;
        const suite = s.slice(j, j + 4);
        if (/^%?I0$/i.test(w) && (m2 = /^\.(1[0-5]|[0-9])(?![0-9])/.exec(suite))) { w += m2[0]; j += m2[0].length; }   // jusqu'à %I0.15 (TSX 37)
        else if (/^%?Q0$/i.test(w) && (m2 = /^\.(1[01]|[0-9])(?![0-9])/.exec(suite))) { w += m2[0]; j += m2[0].length; }
        else if (/^%?(TM|C)\d+$/i.test(w) && (m2 = /^\.[QDV](?![A-Za-z0-9_])/i.exec(suite))) { w += m2[0]; j += m2[0].length; }
        else if (/^%?QW0$/i.test(w) && (m2 = /^\.0(?![0-9])/.exec(suite))) { w += m2[0]; j += m2[0].length; }
        else if (/^%?IW[03]$/i.test(w) && (m2 = /^\.[0-9](?![0-9])/.exec(suite))) { w += m2[0]; j += m2[0].length; }
        const up = w.toUpperCase();
        if (Object.prototype.hasOwnProperty.call(FR_ST, up) && !(noms && noms.has(up))) throw erreurST(`« ${w} » s'écrit ${FR_ST[up]} en texte structuré.`, ligne);
        T.push(MOTS_ST.has(up) ? { k: "kw", v: up, ligne } : { k: "id", v: w, ligne });
        i = j; continue;
      }
      if ((m = /^\d+(?:[.,]\d+)?(ms|s|min|h)?/i.exec(r)) && m[1]) throw erreurST(`« ${m[0]} » : une durée s'écrit T#${m[0].replace(",", ".").replace(/min$/i, "m").toUpperCase()}.`, ligne);
      throw erreurST(SIGNE_ST[c] ? `« ${c} » ne s'écrit pas en texte structuré : ${SIGNE_ST[c]}.` : `je ne comprends pas le signe « ${c} ».`, ligne);
    }
    T.push({ k: "fin", ligne });
    return T;
  }
  /* lire le texte : un arbre d'instructions ; les noms ne sont pas encore reliés aux adresses */
  function lireST(src, noms) {
    const T = lexST(src, noms);
    let p = 0, nFront = 0;
    const voir = () => T[p], prendre = () => T[p++];
    const est = (k, v) => T[p].k === k && (v === undefined || T[p].v === v);
    const decrire = (t) => (t.k === "fin" ? "la fin du texte" : `« ${t.v} »`);
    function attendre(k, v, msg) { if (!est(k, v)) throw erreurST(msg || `${decrire(voir())} : « ${v} » attendu.`, voir().ligne); return prendre(); }
    function pointVirgule(ligne) {
      if (est("op", ";")) { prendre(); return; }
      throw erreurST(`il manque « ; » à la fin de l'instruction.`, ligne);
    }
    function bloc(fins) {
      const L = [];
      while (!(voir().k === "kw" && fins.indexOf(voir().v) >= 0) && voir().k !== "fin") { if (est("op", ";")) { prendre(); continue; } L.push(instruction()); }   // un « ; » de trop : une instruction vide
      return L;
    }
    function instruction() {
      const t = voir();
      if (t.k === "kw" && t.v === "IF") {
        prendre();
        const br = [{ c: expr(), ligne: t.ligne }];
        attendre("kw", "THEN", `après la condition du IF, il faut « THEN ».`);
        br[0].corps = bloc(["ELSIF", "ELSE", "END_IF"]);
        let sinon = null;
        while (est("kw", "ELSIF")) { const l = prendre().ligne; const c = expr(); attendre("kw", "THEN", "après la condition du ELSIF, il faut « THEN »."); br.push({ c, ligne: l, corps: bloc(["ELSIF", "ELSE", "END_IF"]) }); }
        if (est("kw", "ELSE")) { prendre(); sinon = bloc(["END_IF"]); }
        if (!est("kw", "END_IF")) throw erreurST(`le IF de la ligne ${t.ligne} n'est pas fermé par « END_IF; ».`, voir().ligne);
        prendre(); if (est("op", ";")) prendre();
        return { k: "si", br, sinon, ligne: t.ligne };
      }
      if (t.k === "kw" && (t.v === "THEN" || t.v === "ELSIF" || t.v === "ELSE" || t.v === "END_IF")) throw erreurST(`« ${t.v} » sans IF avant lui.`, t.ligne);
      if (t.k === "id") {
        prendre();
        const up = t.v.toUpperCase();
        if (est("op", "(") && (up === "TON" || up === "TOF" || up === "CTU")) {
          prendre();
          const args = [];
          if (!est("op", ")")) for (;;) {
            if (voir().k === "id" && T[p + 1].k === "op" && T[p + 1].v === ":=") { const nom = prendre().v.toUpperCase(); prendre(); args.push({ nom, e: expr() }); }
            else args.push({ e: expr() });
            if (est("op", ",")) { prendre(); continue; }
            break;
          }
          attendre("op", ")", `il manque « ) » pour fermer ${up}( … ).`);
          pointVirgule(t.ligne);
          return { k: up.toLowerCase(), args, ligne: t.ligne };
        }
        if (est("op", "(")) throw erreurST(`« ${t.v}( … ) » : les blocs appelables sont TON, TOF et CTU.`, t.ligne);
        if (est("op", "=")) throw erreurST(`pour écrire dans ${t.v}, c'est « := » (deux-points égal), pas « = ».`, t.ligne);
        if (est("op", ":")) throw erreurST(`après ${t.v}, il faut « := » (deux-points égal, collés).`, t.ligne);
        if (/^(SET|RESET|S|R)$/.test(up) && est("id")) throw erreurST(`« ${t.v} » n'existe pas en texte structuré : écris ${voir().v} := ${/^S/.test(up) ? 1 : 0}; dans un IF … THEN … END_IF;`, t.ligne);
        if (!est("op", ":=")) throw erreurST(`${decrire(voir())} : après le nom « ${t.v} », il faut « := » suivi d'une valeur.`, voir().ligne);
        prendre();
        const e = expr();
        pointVirgule(t.ligne);
        return { k: "aff", v: t.v, e, ligne: t.ligne };
      }
      if (t.k === "fin") throw erreurST("le texte finit trop tôt.", t.ligne);
      throw erreurST(`${decrire(t)} : une instruction commence par un nom (KM1 := …), IF, TON, TOF ou CTU.`, t.ligne);
    }
    function expr() { let g = xor_(); while (est("kw", "OR")) { prendre(); g = { k: "ou", g, d: xor_() }; } return g; }
    function xor_() { let g = et_(); while (est("kw", "XOR")) { prendre(); g = { k: "xor", g, d: et_() }; } return g; }
    function et_() { let g = cmp_(); while (est("kw", "AND") || est("op", "&")) { prendre(); g = { k: "et", g, d: cmp_() }; } return g; }
    function cmp_() {
      const g = add_();
      if (voir().k === "op" && ["=", "<>", "<", "<=", ">", ">="].indexOf(voir().v) >= 0) { const op = prendre().v; return { k: "cmp", op, g, d: add_() }; }
      if (est("op", ":=")) throw erreurST("« := » écrit dans une variable : dans une condition, on compare avec « = ».", voir().ligne);
      return g;
    }
    function add_() { let g = mul_(); while (est("op", "+") || est("op", "-")) { const op = prendre().v; g = { k: "op", op, g, d: mul_() }; } return g; }
    function mul_() { let g = un_(); while (est("op", "*") || est("op", "/") || est("kw", "MOD")) { const op = prendre().v; g = { k: "op", op, g, d: un_() }; } return g; }
    function un_() {
      if (est("kw", "NOT")) { prendre(); return { k: "non", e: un_() }; }
      if (est("op", "-")) { prendre(); return { k: "op", op: "-", g: { k: "nb", v: 0 }, d: un_() }; }
      return prim_();
    }
    function prim_() {
      const t = prendre();
      if (t.k === "nb") return { k: "nb", v: t.v };
      if (t.k === "kw" && (t.v === "TRUE" || t.v === "FALSE")) return { k: "nb", v: t.v === "TRUE" ? 1 : 0, b: true };
      if (t.k === "op" && t.v === "(") { const e = expr(); attendre("op", ")", "une parenthèse n'est pas fermée."); return e; }
      if (t.k === "id") {
        const up = t.v.toUpperCase();
        if (est("op", "(")) {
          if (up === "RE" || up === "FE" || up === "R_TRIG" || up === "F_TRIG") { prendre(); const e = expr(); attendre("op", ")", `il manque « ) » pour fermer ${up}( … ).`); return { k: "front", f: up[0] === "R" ? "re" : "fe", e, id: nFront++, ligne: t.ligne }; }
          if (up === "TON" || up === "TOF" || up === "CTU") throw erreurST(`${up}( … ) est une instruction à part, sur sa ligne : ${up}(%TM0, condition, T#3S); puis on lit %TM0.`, t.ligne);
          throw erreurST(`« ${t.v}( … ) » : les fonctions connues sont RE( ) et FE( ).`, t.ligne);
        }
        return { k: "var", v: t.v, ligne: t.ligne };
      }
      if (t.k === "fin") throw erreurST("le texte finit au milieu d'une expression.", t.ligne);
      if (t.k === "op" && t.v === ";") throw erreurST("il manque une valeur avant « ; ».", t.ligne);
      if (t.k === "op" && t.v === "/") throw erreurST("« / » divise deux nombres : un NON s'écrit NOT.", t.ligne);
      throw erreurST(`« ${t.v} » n'est pas à sa place.`, t.ligne);
    }
    const corps = bloc([]);
    if (voir().k !== "fin") throw erreurST(`${decrire(voir())} n'est pas à sa place.`, voir().ligne);
    return { corps, nFront };
  }

  /* ---------- compiler : relier les noms aux adresses, repérer les erreurs ---------- */
  const NOM_CASE = { no: "contact", nf: "contact", p: "front montant", n: "front descendant" };
  function compiler(P0, ne, ns) {   // ne, ns : le nombre d'entrées et de sorties de l'automate, s'il est connu
    const P = validerProg(P0), inv = tableInverse(P.noms);
    const erreurs = [], alertes = [], fronts = new Set();
    const C = { P, inv, erreurs, alertes, fronts, ladder: [], grafcet: null, fbd: null, st: null, tm: [], cp: [], mots: new Set() };
    const res = (v) => resoudre(v, inv);
    const nomR = (a) => (P.noms[a] ? `${P.noms[a]} (${a})` : a);
    if (P.lang === "ladder") {
      const ecrit = new Map();
      P.ladder.forEach((R, ri) => {
        const NL = R.l.length;
        const lignes = R.l.map((li, l) => ({
          c: li.c.map((cs, c) => {
            if (!cs) return null;
            if (cs.t === "f") return { t: "f" };
            const a = res(cs.v), ou = { r: ri, l, c };
            if (!cs.v) { erreurs.push({ ou, texte: `Réseau ${ri + 1} : un ${NOM_CASE[cs.t]} n'a pas de variable.` }); return { t: cs.t, a: null }; }
            if (!a) { erreurs.push({ ou, texte: `Réseau ${ri + 1} : « ${cs.v} » n'est ni une adresse (%I0.0…) ni un mnémonique de la table.` }); return { t: cs.t, a: null }; }
            const s = sorteAdr(a);
            if (!/^(I|Q|M|X|TM|C|S)$/.test(s)) { erreurs.push({ ou, texte: `Réseau ${ri + 1} : ${a} est un nombre, il ne se lit pas avec un contact.` }); return { t: cs.t, a: null }; }
            if (s === "X") alertes.push({ ou, texte: `Réseau ${ri + 1} : ${a} est une étape de GRAFCET, mais le programme est en Ladder (elle reste à 0).` });
            return { t: cs.t, a };
          }),
          s: (() => {
            const s = li.s; if (!s) return null;
            const ou = { r: ri, l, c: COLS };
            const a = s.t === "ana" ? "%QW0" : res(s.v);
            const k = sorteAdr(a);
            const ko = (t) => { erreurs.push({ ou, texte: `Réseau ${ri + 1} : ${t}` }); return Object.assign({}, s, { a: null }); };
            if (!a) return ko(s.v ? `« ${s.v} » n'est ni une adresse ni un mnémonique de la table.` : "une sortie n'a pas de variable.");
            if (s.t === "bob" || s.t === "s") { if (k !== "Q" && k !== "M") return ko(`une bobine commande une sortie %Q0.x ou un bit %Mx, pas ${a}.`); }
            else if (s.t === "r") { if (!/^(Q|M|TM|C)$/.test(k)) return ko(`R remet à 0 une sortie, un bit, une tempo ou un compteur, pas ${a}.`); }
            else if (s.t === "ton" || s.t === "tof") { if (k !== "TM") return ko(`une temporisation s'appelle %TM0, %TM1…, pas ${a}.`); }
            else if (s.t === "ctu") { if (k !== "C") return ko(`un compteur s'appelle %C0, %C1…, pas ${a}.`); }
            if (s.t === "bob") { const L = ecrit.get(a) || []; L.push(ri + 1); ecrit.set(a, L); }
            if (s.t === "ton" || s.t === "tof") { const n = numAdr(a); if (C.tm[n] && C.tm[n].r !== ri) alertes.push({ ou, texte: `Réseau ${ri + 1} : la temporisation ${a} est déjà utilisée au réseau ${C.tm[n].r + 1}.` }); C.tm[n] = { r: ri, t: s.t, p: s.p }; }
            if (s.t === "ctu") { const n = numAdr(a); C.cp[n] = { r: ri, p: s.p }; }
            return Object.assign({}, s, { a });
          })()
        }));
        // une ligne qui a une sortie est reliée à sa sortie après son dernier élément
        const touche = (l) => [].concat(l > 0 ? R.v[l - 1] || [] : [], R.v[l] || []);
        const depuis = lignes.map((li, l) => {
          if (!li.s) return COLS;
          let d = 0;
          li.c.forEach((cs, c) => { if (cs) d = Math.max(d, c + 1); });
          for (const b of touche(l)) d = Math.max(d, b);
          return d;
        });
        C.ladder.push({ lignes, liens: R.v, depuis, NL });
        for (const li of lignes) for (const cs of li.c) if (cs && cs.a === "%S6") C.horloge = true;
      });
      for (const [a, L] of ecrit) if (L.length > 1) alertes.push({ ou: { r: L[L.length - 1] - 1 }, texte: `${nomR(a)} a une bobine dans plusieurs réseaux (${L.join(", ")}) : seule la dernière compte. Réunis les conditions dans un seul réseau, ou utilise S et R.` });
    } else if (P.lang === "fbd") {
      const ecrit = new Map();
      C.fbd = P.fbd.map((R, ri) => {
        if (!R.e && !(R.s && R.s.v && R.s.t !== "ana")) return null;   // un réseau encore vide : ignoré
        const err = (ou, t) => erreurs.push({ ou: Object.assign({ r: ri }, ou), texte: `Réseau ${ri + 1} : ${t}` });
        function comp(b, path, facultatif) {
          if (!b) { if (!facultatif) err({ p: path.join(".") }, "une entrée n'est pas branchée : touche-la pour y mettre une variable ou un bloc."); return { t: "vide" }; }
          const ou = { p: path.join(".") };
          if (b.t === "var") {
            if (!b.v) { err(ou, "une variable n'a pas de nom."); return { t: "vide" }; }
            const a = res(b.v);
            if (!a) { err(ou, `« ${b.v} » n'est ni une adresse (%I0.0…) ni un mnémonique de la table.`); return { t: "vide" }; }
            const s = sorteAdr(a);
            if (!/^(I|Q|M|X|TM|C|S)$/.test(s)) { err(ou, `${a} est un nombre : compare-le avec un bloc de comparaison.`); return { t: "vide" }; }
            if (s === "X") alertes.push({ ou: Object.assign({ r: ri }, ou), texte: `Réseau ${ri + 1} : ${a} est une étape de GRAFCET, mais le programme est un logigramme (elle reste à 0).` });
            if (a === "%S6") C.horloge = true;
            return { t: "var", a, n: !!b.n };
          }
          if (b.t === "cmp") {
            let a = res(b.v);
            if (!b.v || !a) { err(ou, b.v ? `« ${b.v} » n'est ni une adresse ni un mnémonique de la table.` : "la comparaison n'a pas de valeur à comparer (%C0.V…)."); return { t: "vide" }; }
            if (sorteAdr(a) === "C") a += ".V";
            if (!/^(CV|QW|IW|MW)$/.test(sorteAdr(a))) { err(ou, `on compare un nombre (la valeur d'un compteur, %C0.V, la consigne %QW0, un mot %MW10 ou une entrée analogique %IW3.0), pas ${a}.`); return { t: "vide" }; }
            if (sorteAdr(a) === "MW") C.mots.add(numAdr(a));
            return { t: "cmp", a, op: b.op, x: b.x };
          }
          const o = { t: b.t, a: b.a.map((x, i) => comp(x, path.concat(i), b.t === "ctu" && i === 1)) };
          if (b.t === "ton" || b.t === "tof" || b.t === "ctu") {
            const a = res(b.v), k = b.t === "ctu" ? "C" : "TM";
            if (!a || sorteAdr(a) !== k) err(ou, b.t === "ctu" ? (b.v ? `un compteur s'appelle %C0, %C1…, pas « ${b.v} ».` : "donne une adresse au compteur (%C0, %C1…).") : (b.v ? `une temporisation s'appelle %TM0, %TM1…, pas « ${b.v} ».` : "donne une adresse à la temporisation (%TM0, %TM1…)."));
            else {
              o.n = numAdr(a); o.p = b.p;
              const L = b.t === "ctu" ? C.cp : C.tm;
              if (L[o.n] && L[o.n].r !== ri) alertes.push({ ou: Object.assign({ r: ri }, ou), texte: `Réseau ${ri + 1} : ${a} est déjà utilisé au réseau ${L[o.n].r + 1}.` });
              L[o.n] = b.t === "ctu" ? { r: ri, p: b.p } : { r: ri, t: b.t, p: b.p };
            }
          }
          return o;
        }
        const e = comp(R.e, []);
        const s = R.s, ou = { p: "s" };
        let so = null;
        const a = s.t === "ana" ? "%QW0" : res(s.v), k = sorteAdr(a);
        if (!a) err(ou, s.v ? `« ${s.v} » n'est ni une adresse ni un mnémonique de la table.` : "la sortie n'a pas de variable.");
        else if ((s.t === "bob" || s.t === "s") && k !== "Q" && k !== "M") err(ou, `une sortie commande %Q0.x ou un bit %Mx, pas ${a}.`);
        else if (s.t === "r" && !/^(Q|M|TM|C)$/.test(k)) err(ou, `R remet à 0 une sortie, un bit, une tempo ou un compteur, pas ${a}.`);
        else {
          so = Object.assign({}, s, { a });
          if (s.t === "bob") { const L = ecrit.get(a) || []; L.push(ri + 1); ecrit.set(a, L); }
        }
        return { e, s: so };
      });
      for (const [a, L] of ecrit) if (L.length > 1) alertes.push({ ou: { r: L[L.length - 1] - 1, p: "s" }, texte: `${nomR(a)} est la sortie de plusieurs réseaux (${L.join(", ")}) : seule la dernière compte. Réunis les conditions dans un seul réseau (un bloc OU), ou utilise S et R.` });
    } else if (P.lang === "st") {
      let L = null;
      try { L = lireST(P.st, new Set(Object.values(P.noms).map((n) => String(n).toUpperCase()))); }
      catch (x) { erreurs.push({ ou: { ligne: x.ligne || 1 }, texte: `Ligne ${x.ligne || 1} : ${x.message}` }); }
      if (L) {
        const errL = (ligne, t) => erreurs.push({ ou: { ligne }, texte: `Ligne ${ligne} : ${t}` });
        const appels = new Map();
        function var_(n, ligne) {
          const a = res(n.v);
          if (!a) { errL(ligne, `« ${n.v} » n'est ni une adresse (%I0.0…) ni un mnémonique de la table.`); return { k: "nb", v: 0 }; }
          if (sorteAdr(a) === "X") alertes.push({ ou: { ligne }, texte: `Ligne ${ligne} : ${a} est une étape de GRAFCET, mais le programme est en texte structuré (elle reste à 0).` });
          if (a === "%S6") C.horloge = true;
          if (sorteAdr(a) === "MW") C.mots.add(numAdr(a));
          return { k: "var", a };
        }
        function ex(n, ligne) {
          switch (n.k) {
            case "nb": return n;
            case "var": return var_(n, n.ligne || ligne);
            case "non": return { k: "non", e: ex(n.e, ligne) };
            case "front": return { k: "front", f: n.f, e: ex(n.e, ligne), id: n.id };
            default: { const m = { k: n.k, op: n.op, g: ex(n.g, ligne), d: ex(n.d, ligne) }; accord(m, ligne); return m; }
          }
        }
        // « b » : 0 ou 1 (une entrée, une sortie, un bit…) ; « n » : un nombre (la valeur d'un compteur, un mot, un calcul) ; null : 0 ou 1 écrits tels quels, les deux conviennent
        function sorteEx(n) {
          if (n.faux) return null;   // déjà signalé
          if (n.k === "nb") return n.b ? "b" : n.v === 0 || n.v === 1 ? null : "n";
          if (n.k === "var") return /^(CV|QW|MW|IW)$/.test(sorteAdr(n.a)) ? "n" : "b";
          return n.k === "op" ? "n" : "b";
        }
        const nomEx = (n) => (n.k === "var" ? nomR(n.a) : n.k === "nb" ? String(n.v) : "ce calcul");
        function accord(m, ligne) {
          const G = sorteEx(m.g), D = sorteEx(m.d), avant = erreurs.length;
          if (m.k === "op" && (G === "b" || D === "b")) errL(ligne, m.op === "+" ? "« + » additionne des nombres : un OU s'écrit OR." : m.op === "*" ? "« * » multiplie des nombres : un ET s'écrit AND." : `« ${m.op} » calcule avec des nombres, et ${nomEx(G === "b" ? m.g : m.d)} vaut seulement 0 ou 1.`);
          else if (/^(et|ou|xor)$/.test(m.k) && (G === "n" || D === "n")) errL(ligne, `${nomEx(G === "n" ? m.g : m.d)} est un nombre : compare-le, par exemple ${(G === "n" ? m.g : m.d).k === "var" ? (G === "n" ? m.g : m.d).a : "%C0.V"} >= 3.`);
          else if (m.k === "cmp" && ((G === "b" && D === "n") || (G === "n" && D === "b"))) errL(ligne, `on compare deux nombres, et ${nomEx(G === "b" ? m.g : m.d)} vaut seulement 0 ou 1.`);
          if (erreurs.length > avant || m.g.faux || m.d.faux) m.faux = true;
        }
        const condition = (e, ligne) => { if (sorteEx(e) === "n") errL(ligne, `la condition est un nombre : compare-le, par exemple ${e.k === "var" ? e.a : "%C0.V"} >= 3.`); return e; };
        function adrBloc(arg, k, nom, ligne) {
          const a = arg && arg.e && arg.e.k === "var" ? res(arg.e.v) : null;
          if (!a || sorteAdr(a) !== k) { errL(ligne, `${nom}( … ) commence par ${k === "TM" ? "une temporisation : TON(%TM0, condition, T#3S);" : "un compteur : CTU(%C0, comptage, remise_a_zero, 5);"}`); return -1; }
          return numAdr(a);
        }
        function nombreArg(arg, ligne, quoi) {
          if (!arg || arg.e.k !== "nb") { errL(ligne, `${quoi} est un nombre écrit tel quel (T#3S, 5…).`); return null; }
          return arg.e.v;
        }
        function argsDe(args, noms) {   // positionnels, ou nommés (IN := …, PT := …)
          const r = [];
          args.forEach((x, i) => { const j = x.nom ? noms.indexOf(x.nom) : i; if (j >= 0) r[j] = x; });
          return r;
        }
        function inst(n) {
          if (n.k === "si") return { k: "si", ligne: n.ligne, br: n.br.map((b) => ({ c: condition(ex(b.c, b.ligne), b.ligne), ligne: b.ligne, corps: b.corps.map(inst) })), sinon: n.sinon ? n.sinon.map(inst) : null };
          if (n.k === "aff") {
            const a = res(n.v), k = sorteAdr(a);
            if (!a) errL(n.ligne, `« ${n.v} » n'est ni une adresse ni un mnémonique de la table.`);
            else if (k === "I" || k === "IW") errL(n.ligne, `on n'écrit pas dans une entrée (${nomR(a)}) : seulement dans une sortie %Q0.x, un bit %Mx, un mot %MWx ou la consigne %QW0.`);
            else if (k === "TM" || k === "C" || k === "CV") errL(n.ligne, `${nomR(a)} se commande avec ${k === "TM" ? "TON( … ) ou TOF( … )" : "CTU( … )"}, pas avec « := ».`);
            else if (!/^(Q|M|QW|MW)$/.test(k)) errL(n.ligne, `on n'écrit pas dans ${a}.`);
            if (a && k === "MW") C.mots.add(numAdr(a));
            const val = ex(n.e, n.ligne), sv = sorteEx(val);
            if (a && (k === "Q" || k === "M") && sv === "n") errL(n.ligne, `${nomR(a)} vaut 0 ou 1, et ${nomEx(val)} est un nombre : compare-le, par exemple ${val.k === "var" ? val.a : "%C0.V"} >= 3.`);
            if (a && (k === "QW" || k === "MW") && sv === "b") errL(n.ligne, `${nomR(a)} est un nombre, et ${nomEx(val)} vaut seulement 0 ou 1 : IF ${val.k === "var" ? P.noms[val.a] || val.a : "S1"} THEN ${P.noms[a] || a} := 5; END_IF;`);
            return { k: "aff", a: a && /^(Q|M|QW|MW)$/.test(k) ? a : null, e: val, ligne: n.ligne };
          }
          const nom = n.k.toUpperCase();
          if (n.k === "ton" || n.k === "tof") {
            const A = argsDe(n.args, ["TM", "IN", "PT"]);
            if (n.args.length !== 3) errL(n.ligne, `${nom} attend trois choses : ${nom}(%TM0, condition, T#3S);`);
            const num = adrBloc(A[0], "TM", nom, n.ligne), pt = nombreArg(A[2], n.ligne, "la durée (PT)");
            if (num >= 0) {
              if (appels.has("TM" + num) && appels.get("TM" + num) !== n.ligne) alertes.push({ ou: { ligne: n.ligne }, texte: `Ligne ${n.ligne} : %TM${num} est déjà commandée ligne ${appels.get("TM" + num)}.` });
              appels.set("TM" + num, n.ligne);
              if (pt != null) C.tm[num] = { r: n.ligne, t: n.k, p: Math.max(0.1, Math.min(3600, pt)) };
            }
            return { k: n.k, n: num, e: A[1] ? ex(A[1].e, n.ligne) : { k: "nb", v: 0 }, p: pt == null ? 1 : Math.max(0.1, Math.min(3600, pt)), ligne: n.ligne };
          }
          // CTU(%C0, comptage, remise à zéro, valeur à atteindre)
          const A = argsDe(n.args, ["C", "CU", "R", "PV"]);
          if (n.args.length !== 4) errL(n.ligne, "CTU attend quatre choses : CTU(%C0, comptage, remise_a_zero, 5);");
          const num = adrBloc(A[0], "C", nom, n.ligne), pv = nombreArg(A[3], n.ligne, "la valeur à atteindre (PV)");
          if (num >= 0 && pv != null) C.cp[num] = { r: n.ligne, p: Math.max(1, Math.min(9999, Math.round(pv))) };
          return { k: "ctu", n: num, cu: A[1] ? ex(A[1].e, n.ligne) : { k: "nb", v: 0 }, r: A[2] ? ex(A[2].e, n.ligne) : { k: "nb", v: 0 }, p: pv == null ? 1 : Math.max(1, Math.min(9999, Math.round(pv))), ligne: n.ligne };
        }
        C.st = { corps: L.corps.map(inst), nFront: L.nFront };
      }
    } else {
      const G = P.grafcet, nums = new Set(G.etapes.map((e) => e.n));
      if (!G.etapes.some((e) => e.init)) erreurs.push({ ou: { e: -1 }, texte: "Aucune étape initiale : coche « initiale » pour l'étape de départ (souvent l'étape 0)." });
      const etapes = G.etapes.map((e, ei) => ({
        n: e.n, init: e.init,
        actions: e.actions.map((ac, ai) => {
          const ou = { e: ei, a: ai };
          const a = ac.t === "ana" ? "%QW0" : resoudre(ac.v, inv), k = sorteAdr(a);
          const ko = (t) => { erreurs.push({ ou, texte: `Étape ${e.n} : ${t}` }); return { t: ac.t, ok: false }; };
          if (!a) return ko(ac.v ? `« ${ac.v} » n'est ni une adresse ni un mnémonique de la table.` : "une action n'a pas de variable.");
          if ((ac.t === "n" || ac.t === "s") && k !== "Q" && k !== "M") return ko(`l'action commande une sortie %Q0.x (ou un bit %Mx), pas ${a}.`);
          if (ac.t === "r" && !/^(Q|M|C)$/.test(k)) return ko(`R remet à 0 une sortie, un bit ou un compteur, pas ${a}.`);
          if (ac.t === "inc" && k !== "C") return ko(`on compte avec un compteur (%C0…), pas ${a}.`);
          let si = null;
          if (ac.si && ac.si.trim()) { try { si = parser(ac.si, inv); } catch (x) { return ko(`la condition « ${ac.si} » : ${x.message}.`); } }
          if (si) parcourir(si, (n) => { if (n.k === "fm" || n.k === "fd") fronts.add(n.a); });
          return { t: ac.t, a, x: ac.x, si, ok: true };
        })
      }));
      const trans = G.transitions.map((t, ti) => {
        const ou = { t: ti }, nom = `Transition ${ti + 1}${t.de.length && t.vers.length ? ` (${t.de.join(", ")} → ${t.vers.join(", ")})` : ""}`;
        let err = null, ast = null;
        if (!t.de.length) err = "écris l'étape d'avant (« de »).";
        else if (!t.vers.length) err = "écris l'étape d'après (« vers »).";
        else { const m = t.de.concat(t.vers).find((n) => !nums.has(n)); if (m != null) err = `l'étape ${m} n'existe pas.`; }
        if (!err) { try { ast = parser(t.r, inv); } catch (x) { err = `la réceptivité « ${t.r} » : ${x.message}.`; } }
        if (err) erreurs.push({ ou, texte: `${nom} : ${err}` });
        const tempos = [];
        if (ast) parcourir(ast, (n) => { if (n.k === "fm" || n.k === "fd") fronts.add(n.a); if (n.k === "tempo") { tempos.push(n); if (!nums.has(n.n)) erreurs.push({ ou, texte: `${nom} : la temporisation parle de l'étape ${n.n}, qui n'existe pas.` }); } });
        return { de: t.de, vers: t.vers, ast, ok: !err, tempos };
      });
      for (const tr of trans) if (tr.ast) parcourir(tr.ast, (n) => { if (n.a === "%S6") C.horloge = true; if (n.k === "cmp" && sorteAdr(n.a) === "MW") C.mots.add(numAdr(n.a)); });
      for (const e of etapes) for (const ac of e.actions) if (ac.si) parcourir(ac.si, (n) => { if (n.a === "%S6") C.horloge = true; });
      for (const e of etapes) if (!trans.some((t) => t.de.indexOf(e.n) >= 0) && G.etapes.length > 1) alertes.push({ ou: { e: G.etapes.findIndex((x) => x.n === e.n) }, texte: `L'étape ${e.n} n'a pas de transition après elle : une fois active, elle le reste.` });
      C.grafcet = { etapes, trans };
    }
    jamais(C, ne, ns);
    return C;
  }
  /* Ce qui ne marchera jamais, sans être une faute d'écriture (décembre 2026) : une temporisation lue mais jamais lancée, un compteur
     jamais compté, un bit ou une sortie lus mais jamais écrits (ils restent à 0), une adresse que cet automate n'a pas. */
  function jamais(C, ne, ns) {
    const P = C.P, g = P.lang === "grafcet", lus = new Map(), ecrits = new Set(), toutes = new Map();
    const nomR = (a) => (P.noms[a] ? `${P.noms[a]} (${a})` : a);
    const vu = (a, ou, prefixe) => { if (a && !toutes.has(a)) toutes.set(a, { ou, prefixe }); };
    const lu = (a, ou, prefixe) => { if (!a) return; vu(a, ou, prefixe); if (!lus.has(a)) lus.set(a, { ou, prefixe }); };
    const ecrit = (a, ou, prefixe) => { if (!a) return; vu(a, ou, prefixe); ecrits.add(a); };
    let enCours = false;   // un réseau pas fini : on ne parle pas encore de ce qui n'est écrit nulle part (le contact de maintien se pose avant la bobine)
    if (P.lang === "ladder") C.ladder.forEach((R, r) => {   // un réseau sans sortie, une ligne oubliée à côté
      const plein = R.lignes.map((li) => li.c.some((cs) => cs && cs.t !== "f")), x = `Réseau ${r + 1}`;
      if (!plein.some(Boolean)) return;
      if (!R.lignes.some((li) => li.s)) { enCours = true; C.alertes.push({ ou: { r, l: 0, c: COLS }, texte: `${x} : il n'a pas encore de sortie (la case de droite), il ne commande rien.` }); return; }
      R.lignes.forEach((li, l) => { if (plein[l] && !li.s && !((R.liens[l - 1] || []).length || (R.liens[l] || []).length)) C.alertes.push({ ou: { r, l, c: 0 }, texte: `${x} : la ligne ${l + 1} n'est reliée à rien : ajoute une liaison verticale (le bouton +) pour qu'elle serve.` }); });
    });
    if (P.lang === "ladder") C.ladder.forEach((R, r) => R.lignes.forEach((li, l) => {
      const x = `Réseau ${r + 1}`; li.c.forEach((cs, c) => { if (cs && cs.a) lu(cs.a, { r, l, c }, x); }); if (li.s && li.s.a && li.s.t !== "r") ecrit(li.s.a, { r, l, c: COLS }, x);
    }));
    else if (P.lang === "fbd") C.fbd.forEach((R, r) => {
      if (!R) return; const x = `Réseau ${r + 1}`, voir = (b, ch) => { if (!b) return; const ou = { r, p: ch.join(".") }; if (b.t === "var" || b.t === "cmp") lu(b.a, ou, x); else { if (b.n != null && b.a) ecrit((b.t === "ctu" ? "%C" : "%TM") + b.n, ou, x); (b.a || []).forEach((y, i) => voir(y, ch.concat(i))); } };
      voir(R.e, []); if (R.s && R.s.t !== "r") ecrit(R.s.a, { r, p: "s" }, x);
    });
    else if (P.lang === "st" && C.st) {
      const voirE = (n, ligne) => { if (!n) return; if (n.k === "var") lu(n.a, { ligne }, `Ligne ${ligne}`); for (const y of [n.e, n.g, n.d]) if (y && typeof y === "object") voirE(y, ligne); };
      const voir = (L) => L.forEach((n) => {
        const x = `Ligne ${n.ligne}`;
        if (n.k === "si") { n.br.forEach((b) => { voirE(b.c, b.ligne); voir(b.corps); }); if (n.sinon) voir(n.sinon); return; }
        if (n.k === "aff") { voirE(n.e, n.ligne); ecrit(n.a, { ligne: n.ligne }, x); }
        else if (n.k === "ctu") { voirE(n.cu, n.ligne); voirE(n.r, n.ligne); if (n.n >= 0) ecrit("%C" + n.n, { ligne: n.ligne }, x); }
        else { voirE(n.e, n.ligne); if (n.n >= 0) ecrit("%TM" + n.n, { ligne: n.ligne }, x); }
      });
      voir(C.st.corps);
    } else if (g) {
      C.grafcet.trans.forEach((t, i) => parcourir(t.ast, (n) => { if (n.a) lu(n.a, { t: i }, `Transition ${i + 1}`); }));
      C.grafcet.etapes.forEach((e, i) => e.actions.forEach((ac, j) => { const ou = { e: i, a: j }, x = `Étape ${e.n}`; if (ac.ok && ac.t !== "r") ecrit(ac.a, ou, x); if (ac.si) parcourir(ac.si, (n) => { if (n.a) lu(n.a, ou, x); }); }));
    }
    const taille = (a) => { const k = sorteAdr(a), n = numAdr(a), m = k === "I" ? ne : k === "Q" ? ns : 0; return m > 0 && n >= m ? (k === "I" ? "entrées, %I0.0 à %I0." : "sorties, %Q0.0 à %Q0.") + (m - 1) : ""; };
    for (const [a, x] of toutes) { const t = taille(a); if (t) C.erreurs.push({ ou: x.ou, texte: `${x.prefixe} : ${nomR(a)} n'existe pas sur cet automate (il a ${sorteAdr(a) === "I" ? ne : ns} ${t}).` }); }
    if (enCours || C.erreurs.length) return;
    for (const [a, x] of lus) {
      const k = sorteAdr(a), base = k === "CV" ? a.replace(/\.V$/, "") : a; if (ecrits.has(base) || taille(a)) continue; const dire = (t) => C.alertes.push({ ou: x.ou, texte: `${x.prefixe} : ${t}` });
      if (k === "TM") dire(g ? `${nomR(a)} n'est jamais lancée dans un GRAFCET : une temporisation s'y écrit t/X2/3s (3 s après l'activation de l'étape 2).` : `${nomR(a)} n'est lancée par aucune TON ni TOF : elle reste à 0.`);
      else if (k === "C" && !g) dire(`${nomR(a)} n'est compté par aucun CTU : il reste à 0.`);
      else if (k === "CV") dire(g ? `aucune étape ne compte sur ${nomR(base)} (action + 1) : il reste à 0.` : `${nomR(base)} n'est compté par aucun CTU : il reste à 0.`);
      else if (k === "M") dire(`le bit ${nomR(a)} n'est écrit nulle part : il reste à 0.`);
      else if (k === "Q") dire(`la sortie ${nomR(a)} n'est commandée nulle part dans le programme : elle reste à 0.`);
    }
    // en GRAFCET, un compteur n'a pas de valeur à atteindre : %C0 tout seul n'est jamais vrai
    if (g) for (const [a, x] of lus) if (sorteAdr(a) === "C") C.alertes.push({ ou: x.ou, texte: `${x.prefixe} : ${nomR(a)} tout seul n'est jamais vrai dans un GRAFCET : compare sa valeur, par exemple ${a}.V >= 5.` });
  }

  /* ---------- l'automate en marche ---------- */
  const FIL = { t: "f" };
  // un mot (%MW) : un entier signé de 16 bits ; l'automate de l'atelier sature au lieu de déborder, et perd la partie décimale
  const entier16 = (v) => { const x = Math.trunc(Number(v) || 0); return Math.max(-32768, Math.min(32767, x)); };
  function creerAutomate(prog, ne, ns) {   // ne, ns : le nombre d'entrées et de sorties (8 et 8 ; 12 entrées pour le module logique ; 16 et 12 pour le TSX 37)
    const nI = Math.max(1, Math.min(NE, ne || 8)), nQ = Math.max(1, Math.min(NS, ns || 8)), C = compiler(prog, nI, nQ);
    let t = 0, aq = 0, instable = false, fugaces = false;
    const I = new Array(nI).fill(false), Q = new Array(nQ).fill(false), M = new Array(NM).fill(false);
    const memoQ = new Array(nQ).fill(false), memoM = new Array(NM).fill(false);
    const MW = new Array(NMW).fill(0), IW = new Map(), motsLus = [...C.mots].sort((a, b) => a - b);
    const TM = [], CP = [];
    for (let k = 0; k < NTM; k++) TM.push({ in: false, t0: 0, q: false, p: 0, sorte: "ton" });
    for (let k = 0; k < NCP; k++) CP.push({ v: 0, p: 0, cu: false });
    const X = new Set(), depuis = new Map(), memC = new Map(), memF = new Map(), memB = new Map(), memS = new Map();
    const comparer = (v, op, w) => { switch (op) { case "=": return v === w; case "<>": return v !== w; case "<": return v < w; case ">": return v > w; case "<=": return v <= w; case ">=": return v >= w; } return false; };
    let flux = [];

    function lire(a) {
      const n = numAdr(a);
      switch (sorteAdr(a)) {
        case "I": return I[n]; case "Q": return Q[n]; case "M": return M[n]; case "X": return X.has(n);
        case "TM": return TM[n].q; case "C": return CP[n].p > 0 && CP[n].v >= CP[n].p;
        case "CV": return CP[n].v; case "QW": return aq;
        case "MW": return MW[n]; case "IW": return IW.get(a) || 0;
        case "S": return ((t + EPS) % 1000) < 500;   // %S6 : 1 pendant la première demi-seconde de chaque seconde
      }
      return false;
    }
    function ecrire(a, v) { const n = numAdr(a), k = sorteAdr(a); if (k === "Q") { if (n < nQ) Q[n] = !!v; } else if (k === "M") M[n] = !!v; else if (k === "MW") MW[n] = entier16(v); }
    function evalAst(nd, it) {
      switch (nd.k) {
        case "cst": return nd.v;
        case "var": return !!lire(nd.a);
        case "non": return !evalAst(nd.e, it);
        case "et": return nd.l.every((x) => evalAst(x, it));
        case "ou": return nd.l.some((x) => evalAst(x, it));
        case "fm": case "fd": {
          if (it > 0) return false;   // un front ne franchit qu'une transition à la fois
          const cur = !!lire(nd.a), prev = memF.has(nd.a) ? memF.get(nd.a) : cur;
          return nd.k === "fm" ? cur && !prev : !cur && prev;
        }
        case "tempo": return X.has(nd.n) && t - (depuis.has(nd.n) ? depuis.get(nd.n) : t) >= nd.d - EPS;
        case "cmp": {
          const v = Number(lire(nd.a)), w = nd.v;
          switch (nd.op) { case "=": return v === w; case "<>": return v !== w; case "<": return v < w; case ">": return v > w; case "<=": return v <= w; case ">=": return v >= w; }
        }
      }
      return false;
    }

    /* Ladder */
    function contact(cs, cle) {
      const cur = cs.a ? !!lire(cs.a) : false;
      if (cs.t === "no") return cur;
      if (cs.t === "nf") return !cur;
      const prev = memC.has(cle) ? memC.get(cle) : cur;
      memC.set(cle, cur);
      return cs.t === "p" ? cur && !prev : !cur && prev;
    }
    function fusion(o, liens, b) {
      const r = o.slice();
      for (let i = 0; i < o.length;) {
        let j = i; while (j + 1 < o.length && liens[j] && liens[j].indexOf(b) >= 0) j++;
        if (j > i) { let v = false; for (let k = i; k <= j; k++) v = v || o[k]; for (let k = i; k <= j; k++) r[k] = v; }
        i = j + 1;
      }
      return r;
    }
    function tempo(st, pin, sorte, P) {
      if (sorte === "ton") { if (pin && !st.in) st.t0 = t; st.in = pin; st.q = pin && t - st.t0 >= P - EPS; }
      else { if (!pin && st.in) st.t0 = t; st.in = pin; st.q = pin || (st.q && t - st.t0 < P - EPS); }
      st.p = P; st.sorte = sorte;
    }
    function sortie(s, pw) {
      if (!s.a) return;
      const n = numAdr(s.a), k = sorteAdr(s.a);
      switch (s.t) {
        case "bob": ecrire(s.a, pw); break;
        case "s": if (pw) ecrire(s.a, true); break;
        case "r":
          if (!pw) break;
          if (k === "TM") { const st = TM[n]; st.t0 = t; st.q = false; }
          else if (k === "C") CP[n].v = 0;
          else ecrire(s.a, false);
          break;
        case "ton": case "tof": tempo(TM[n], pw, s.t, s.p * 1000); break;
        case "ctu": { const c = CP[n]; c.p = s.p; if (pw && !c.cu) c.v = Math.min(9999, c.v + 1); c.cu = pw; break; }
        case "ana": if (pw) aq = s.x; break;
      }
    }
    function cycleLadder() {
      flux = C.ladder.map((R, ri) => {
        const L = R.NL;
        let p = new Array(L).fill(true);
        const B = [p.slice()], ok = [];
        for (let c = 0; c < COLS; c++) {
          const o = new Array(L), okc = new Array(L);
          for (let l = 0; l < L; l++) {
            let cs = R.lignes[l].c[c];
            if (!cs && c >= R.depuis[l]) cs = FIL;
            if (!cs) { o[l] = false; okc[l] = null; }
            else if (cs.t === "f") { o[l] = p[l]; okc[l] = true; }
            else { const v = contact(cs, ri + ":" + l + ":" + c); okc[l] = v; o[l] = p[l] && v; }
          }
          p = fusion(o, R.liens, c + 1);
          B.push(p.slice()); ok.push(okc);
        }
        for (let l = 0; l < L; l++) if (R.lignes[l].s) sortie(R.lignes[l].s, p[l]);
        return { B, ok, s: p.slice() };
      });
    }

    /* Logigramme : chaque réseau, dans l'ordre ; toutes les entrées sont calculées (les fronts et les tempos des
       branches gardent leur mémoire), puis la sortie ; vals : la valeur de chaque bloc, pour la vue en direct */
    function bloc(b, cle, vals) {
      let r = false;
      if (b.t === "var") r = b.n ? !lire(b.a) : !!lire(b.a);
      else if (b.t === "cmp") r = comparer(Number(lire(b.a)), b.op, b.x);
      else if (b.t !== "vide") {
        const v = b.a.map((x, i) => (x ? bloc(x, cle + "." + i, vals) : false));
        switch (b.t) {
          case "et": r = v.every(Boolean); break;
          case "ou": r = v.some(Boolean); break;
          case "xor": r = v[0] !== v[1]; break;
          case "non": r = !v[0]; break;
          case "fm": case "fd": { const prev = memB.has(cle) ? memB.get(cle) : v[0]; memB.set(cle, v[0]); r = b.t === "fm" ? v[0] && !prev : !v[0] && prev; break; }
          case "sr": case "rs": { let q = !!memB.get(cle); if (b.t === "sr") { if (v[0]) q = true; else if (v[1]) q = false; } else { if (v[1]) q = false; else if (v[0]) q = true; } memB.set(cle, q); r = q; break; }
          case "ton": case "tof": if (b.n != null) { tempo(TM[b.n], v[0], b.t, b.p * 1000); r = TM[b.n].q; } break;
          case "ctu": if (b.n != null) { const c = CP[b.n]; c.p = b.p; if (v[1]) c.v = 0; else if (v[0] && !c.cu) c.v = Math.min(9999, c.v + 1); c.cu = v[0]; r = c.p > 0 && c.v >= c.p; } break;
        }
      }
      if (vals) vals[cle] = r;
      return r;
    }
    function cycleFbd() {
      flux = C.fbd.map((R, ri) => {
        if (!R) return null;
        const vals = {}, pw = bloc(R.e, String(ri), vals);
        if (R.s) sortie(R.s, pw);
        vals.s = pw;
        return vals;
      });
    }
    /* Texte structuré : les instructions dans l'ordre, à chaque cycle ; flux : les lignes exécutées */
    function valST(n) {
      switch (n.k) {
        case "nb": return n.v;
        case "var": { const v = lire(n.a); return typeof v === "boolean" ? (v ? 1 : 0) : Number(v) || 0; }
        case "non": return valST(n.e) ? 0 : 1;
        case "front": { const cur = !!valST(n.e), prev = memS.has(n.id) ? memS.get(n.id) : cur; memS.set(n.id, cur); return (n.f === "re" ? cur && !prev : !cur && prev) ? 1 : 0; }
        case "ou": { const g = valST(n.g), d = valST(n.d); return g || d ? 1 : 0; }
        case "et": { const g = valST(n.g), d = valST(n.d); return g && d ? 1 : 0; }
        case "xor": return !!valST(n.g) !== !!valST(n.d) ? 1 : 0;
        case "cmp": return comparer(valST(n.g), n.op, valST(n.d)) ? 1 : 0;
        case "op": {
          const g = valST(n.g), d = valST(n.d);
          switch (n.op) { case "+": return g + d; case "-": return g - d; case "*": return g * d; case "/": return d === 0 ? 0 : g / d; case "MOD": return d === 0 ? 0 : g % d; }
        }
      }
      return 0;
    }
    function execST(L, lignes) {
      for (const n of L) {
        if (n.k === "si") {
          let fait = false;
          for (const b of n.br) { lignes.add(b.ligne); if (valST(b.c)) { execST(b.corps, lignes); fait = true; break; } }
          if (!fait && n.sinon) execST(n.sinon, lignes);
          continue;
        }
        lignes.add(n.ligne);
        if (n.k === "aff") { if (!n.a) continue; const v = valST(n.e); if (n.a === "%QW0") aq = Math.max(0, Math.min(10, Math.round(v * 100) / 100)); else if (sorteAdr(n.a) === "MW") ecrire(n.a, v); else ecrire(n.a, !!v); }
        else if (n.k === "ton" || n.k === "tof") { if (n.n >= 0) tempo(TM[n.n], !!valST(n.e), n.k, n.p * 1000); }
        else if (n.k === "ctu") { if (n.n < 0) continue; const c = CP[n.n], cu = !!valST(n.cu); c.p = n.p; if (valST(n.r)) c.v = 0; else if (cu && !c.cu) c.v = Math.min(9999, c.v + 1); c.cu = cu; }
      }
    }
    function cycleSt() { const lignes = new Set(); if (C.st) execST(C.st.corps, lignes); flux = [...lignes].sort((a, b) => a - b); }

    /* GRAFCET */
    function activer(n) {
      const e = C.grafcet.etapes.find((x) => x.n === n); if (!e) return;
      for (const ac of e.actions) {
        if (!ac.ok) continue;
        const k = sorteAdr(ac.a), i = numAdr(ac.a);
        if (ac.si && !evalAst(ac.si, 1)) continue;
        if (ac.t === "s") { if (k === "Q") { if (i < nQ) memoQ[i] = true; } else memoM[i] = true; }
        else if (ac.t === "r") { if (k === "Q") { if (i < nQ) memoQ[i] = false; } else if (k === "M") memoM[i] = false; else if (k === "C") CP[i].v = 0; }
        else if (ac.t === "inc") CP[i].v = Math.min(9999, CP[i].v + 1);
      }
    }
    function cycleGrafcet() {
      const G = C.grafcet, debut = new Map();   // l'état au début du cycle : une étape (ou un compteur) qui change pendant ce cycle est un front au cycle d'après (↑X2)
      for (const a of C.fronts) debut.set(a, !!lire(a));
      let it = 0;
      for (; it < 50; it++) {
        const fr = G.trans.filter((tr) => tr.ok && tr.de.every((n) => X.has(n)) && evalAst(tr.ast, it));
        if (!fr.length) break;
        const des = new Set(), act = new Set();
        for (const tr of fr) { for (const n of tr.de) des.add(n); for (const n of tr.vers) act.add(n); }
        for (const n of des) if (!act.has(n)) X.delete(n);
        for (const n of act) if (!X.has(n)) { X.add(n); depuis.set(n, t); activer(n); }
      }
      fugaces = it >= 50;
      for (const [a, v] of debut) memF.set(a, v);
      const q = new Array(nQ).fill(false), m = new Array(NM).fill(false);
      let v = null;
      for (const e of G.etapes) {
        if (!X.has(e.n)) continue;
        for (const ac of e.actions) {
          if (!ac.ok || (ac.t !== "n" && ac.t !== "ana")) continue;
          if (ac.si && !evalAst(ac.si, 1)) continue;
          if (ac.t === "ana") { if (v === null) v = ac.x; continue; }
          const k = sorteAdr(ac.a), i = numAdr(ac.a);
          if (k === "Q") { if (i < nQ) q[i] = true; } else if (k === "M") m[i] = true;
        }
      }
      for (let k = 0; k < nQ; k++) Q[k] = q[k] || memoQ[k];
      for (let k = 0; k < NM; k++) M[k] = m[k] || memoM[k];
      aq = v === null ? 0 : v;
    }

    function texteEtat() {
      let s = "";
      for (const b of Q) s += b ? "1" : "0";
      s += "|"; for (const b of M) s += b ? "1" : "0";
      s += "|" + [...X].sort((a, b) => a - b).join(",") + "|" + aq + "|";
      for (const x of TM) s += (x.q ? "1" : "0") + (x.in ? "1" : "0");
      s += "|"; for (const x of CP) s += x.v + ",";
      s += "|"; for (const [k, v] of memC) s += k + (v ? "1" : "0");
      s += "|"; for (const [k, v] of memF) s += k + (v ? "1" : "0");
      s += "|"; for (const [k, v] of memB) s += k + (v ? "1" : "0");
      s += "|"; for (const [k, v] of memS) s += k + (v ? "1" : "0");
      if (motsLus.length) { s += "|"; for (const n of motsLus) s += MW[n] + ","; }
      return s;
    }
    function demarrer(tt) {
      t = tt || 0; aq = 0; instable = false; fugaces = false;
      Q.fill(false); M.fill(false); memoQ.fill(false); memoM.fill(false); I.fill(false); MW.fill(0);
      for (const x of TM) Object.assign(x, { in: false, t0: t, q: false });
      for (const x of CP) Object.assign(x, { v: 0, cu: false });
      for (const [n, c] of C.tm.entries()) if (c) { TM[n].p = c.p * 1000; TM[n].sorte = c.t; }
      for (const [n, c] of C.cp.entries()) if (c) CP[n].p = c.p;
      X.clear(); depuis.clear(); memC.clear(); memF.clear(); memB.clear(); memS.clear(); flux = [];
      if (C.grafcet) for (const e of C.grafcet.etapes) if (e.init) { X.add(e.n); depuis.set(e.n, t); }
      if (C.grafcet) for (const e of C.grafcet.etapes) if (e.init) activer(e.n);
    }
    function scan(entrees, tt, ana) {   // ana : les entrées analogiques, { "%IW3.0": 7100 }
      t = tt == null ? t : tt;
      for (let k = 0; k < nI; k++) I[k] = !!(entrees && entrees[k]);
      if (ana) for (const a of Object.keys(ana)) IW.set(a, entier16(ana[a]));
      let avant = texteEtat(), n = 0;
      for (; n < 60; n++) {
        if (C.P.lang === "ladder") cycleLadder(); else if (C.P.lang === "fbd") cycleFbd(); else if (C.P.lang === "st") cycleSt(); else cycleGrafcet();
        const apres = texteEtat();
        if (apres === avant) break;
        avant = apres;
      }
      instable = n >= 60;
      return { Q: Q.slice(), aq };
    }
    function prochain() {
      let e = Infinity;
      if (C.horloge) e = (Math.floor((t + EPS) / 500) + 1) * 500;   // %S6 change toutes les 0,5 s
      for (const st of TM) {
        if (!(st.p > 0)) continue;
        if (st.sorte === "ton" && st.in && !st.q) e = Math.min(e, st.t0 + st.p);
        if (st.sorte === "tof" && !st.in && st.q) e = Math.min(e, st.t0 + st.p);
      }
      if (C.grafcet) {
        const voir = (tp) => { if (X.has(tp.n)) { const f = (depuis.has(tp.n) ? depuis.get(tp.n) : t) + tp.d; if (f > t + EPS) e = Math.min(e, f); } };
        for (const tr of C.grafcet.trans) if (tr.ok && tr.de.every((n) => X.has(n))) for (const tp of tr.tempos) voir(tp);
        for (const et of C.grafcet.etapes) if (X.has(et.n)) for (const ac of et.actions) if (ac.si) parcourir(ac.si, (nd) => { if (nd.k === "tempo") voir(nd); });
      }
      return e;
    }
    function etat() {
      const o = {
        lang: C.P.lang, t, I: I.slice(), Q: Q.slice(), M: M.slice(0, 16), aq,
        X: [...X].sort((a, b) => a - b), depuis: Object.fromEntries([...depuis].map(([k, v]) => [k, t - v])),
        TM: TM.slice(0, 8).map((x) => ({ q: x.q, in: x.in, p: x.p, sorte: x.sorte, et: x.sorte === "ton" ? (x.in ? Math.min(x.p, t - x.t0) : 0) : (!x.in && x.q ? t - x.t0 : 0) })),
        C: CP.slice(0, 8).map((x) => ({ v: x.v, p: x.p })),
        flux, instable, fugaces,
        franchissables: C.grafcet ? C.grafcet.trans.map((tr) => tr.ok && tr.de.every((n) => X.has(n))) : []
      };
      if (motsLus.length) o.MW = motsLus.map((n) => [n, MW[n]]);   // la table d'animation : les mots du programme
      if (IW.size) o.IW = Object.fromEntries(IW);
      return o;
    }
    // le pupitre opérateur (ou la supervision) écrit et lit des mots, entre deux cycles
    const ecrireMot = (n, v) => { if (n >= 0 && n < NMW) MW[n] = entier16(v); };
    const lireMot = (n) => (n >= 0 && n < NMW ? MW[n] : 0);
    demarrer(0);
    return { demarrer, scan, prochain, etat, lire, ecrireMot, lireMot, erreurs: C.erreurs, alertes: C.alertes, compile: C };
  }

  function analyser(prog, ne, ns) { const C = compiler(prog, ne, ns); return { erreurs: C.erreurs, alertes: C.alertes }; }
  const nomOu = (a, noms) => (noms && noms[a] ? noms[a] : a);

  const API = { NE, NS, NMW, COLS, LIGNES_MAX, canon, sorteAdr, numAdr, nomValide, pourquoiPas, tableInverse, resoudre, adresses,
    progDefaut, reseauVide, ligneVide, validerProg, texteAfficheur, listeEtapes, parser, lexer, compiler, analyser, creerAutomate, nomOu,
    BLOCS, reseauVideF, validerBloc, lireST, lexST };
  if (typeof module === "object" && module.exports) module.exports = API; else g.SchemasAutomate = API;
})(typeof window !== "undefined" ? window : globalThis);
