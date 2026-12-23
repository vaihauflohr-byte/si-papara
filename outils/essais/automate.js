/* L'automate de Schéma simu, contrôlé par un second interprète écrit à part : node outils/essais/automate.js [graine] [programmes par langage]
   1. Des programmes tirés au hasard (Ladder, logigramme, texte structuré), des entrées tirées au hasard dans le temps : les deux interprètes doivent donner
      les mêmes sorties, bits, temporisations et compteurs à chaque instant.
   2. Les fautes de texte structuré qu'un élève fait souvent : chacune doit recevoir une explication, et une écriture juste ne doit rien recevoir.
   Le GRAFCET se contrôle à l'écran : python3 outils/essais/schemas-dessins.py grafcet */
const SA = require(require("path").join(__dirname, "..", "..", "entrainements", "schemas", "automate.js"));
let g = +process.argv[2] || 1; const N = +process.argv[3] || 400;
const al = () => { g |= 0; g = (g + 0x6d2b79f5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ent = (a, b) => a + Math.floor(al() * (b - a + 1)), un = (L) => L[ent(0, L.length - 1)];
/* ---------- la référence : des cycles répétés jusqu'à ce que rien ne change ---------- */
function Ref(corps) {   // corps(E) : un cycle, avec E = { I, Q, M, TM, C, t, front(id, v), ton(...), tof, ctu }
  const E = { I: Array(8).fill(false), Q: Array(8).fill(false), M: Array(64).fill(false), T: {}, C: {}, F: {}, B: {}, W: {}, t: 0, aq: 0 };
  E.front = (id, v) => { const p = id in E.F ? E.F[id] : v; E.F[id] = v; return [v && !p, !v && p]; };
  E.ton = (n, v, p) => { const T = E.T[n] || (E.T[n] = { in: false, d: 0, q: false }); if (v) { if (!T.in) T.d = E.t; T.q = E.t - T.d >= p - 1e-6; } else T.q = false; T.in = v; };
  E.tof = (n, v, p) => { const T = E.T[n] || (E.T[n] = { in: false, d: 0, q: false }); if (v) T.q = true; else { if (T.in) T.d = E.t; if (T.q && E.t - T.d >= p - 1e-6) T.q = false; } T.in = v; };
  E.ctu = (n, v, p, r) => { const K = E.C[n] || (E.C[n] = { v: 0, in: false, p }); K.p = p; if (r) K.v = 0; else if (v && !K.in) K.v++; K.in = v; };
  E.q = (n) => !!(E.T[n] && E.T[n].q); E.at = (n) => !!(E.C[n] && E.C[n].v >= E.C[n].p); E.cv = (n) => (E.C[n] ? E.C[n].v : 0);
  const etat = () => JSON.stringify([E.Q, E.M.slice(0, 8), Object.entries(E.T).map(([k, x]) => [k, x.q, x.in]), Object.entries(E.C).map(([k, x]) => [k, x.v]), E.F, E.B, E.aq, E.W]);
  E.scan = (I, t) => { E.I = I.slice(); E.t = t; let a = etat(), n = 0; for (; n < 60; n++) { corps(E); const b = etat(); if (b === a) break; a = b; } E.inst = n >= 60; };
  return E;
}
const lit = (E, a) => { const m = /^%(I0\.|Q0\.|M|TM|C)(\d+)$/.exec(a); const n = +m[2]; return m[1] === "I0." ? E.I[n] : m[1] === "Q0." ? E.Q[n] : m[1] === "M" ? E.M[n] : m[1] === "TM" ? E.q(n) : E.at(n); };
const ecr = (E, a, v) => { const m = /^%(Q0\.|M)(\d+)$/.exec(a); (m[1] === "M" ? E.M : E.Q)[+m[2]] = v; };
/* ---------- Ladder au hasard ---------- */
const VAR = ["%I0.0", "%I0.1", "%I0.2", "%I0.3", "%M0", "%M1", "%Q0.0", "%Q0.1", "%TM0", "%TM1", "%C0"];
function ladder() {
  const RS = []; const nr = ent(1, 4); const tmLibre = [0, 1], cLibre = [0];
  for (let r = 0; r < nr; r++) {
    const nl = ent(1, 4), l = [], v = [];
    for (let i = 0; i < nl; i++) {
      const c = [0, 1, 2, 3, 4].map(() => (al() < 0.5 ? null : al() < 0.25 ? { t: "f" } : { t: un(["no", "no", "no", "nf", "nf", "p", "n"]), v: un(VAR) }));
      let s = null;
      if (i === 0 || al() < 0.35) { const t = un(["bob", "bob", "s", "r", "ton", "tof", "ctu", "ana"]); if (t === "bob" || t === "s") s = { t, v: un(["%M0", "%M1", "%Q0.0", "%Q0.1", "%Q0.2"]) }; else if (t === "r") s = { t, v: un(["%M0", "%M1", "%Q0.0", "%Q0.1", "%C0"]) }; else if (t === "ana") s = { t, v: "%QW0", x: ent(0, 10) }; else if (t === "ctu") { if (cLibre.length) s = { t, v: "%C" + cLibre.pop(), p: ent(1, 4) }; } else if (tmLibre.length) s = { t, v: "%TM" + tmLibre.pop(), p: un([0.5, 1, 2, 3.5]) }; }
      l.push({ c, s });
    }
    for (let i = 0; i + 1 < nl; i++) v.push([1, 2, 3, 4, 5].filter(() => al() < 0.3));
    RS.push({ com: "", l, v });
  }
  return { prog: { lang: "ladder", noms: {}, ladder: RS }, ref: Ref((E) => { RS.forEach((X, r) => {
    const n = X.l.length;
    // une ligne avec sortie est reliée après son dernier élément (ou sa dernière liaison)
    const fin = X.l.map((li, i) => { if (!li.s) return 99; let d = 0; li.c.forEach((c, k) => { if (c) d = Math.max(d, k + 1); }); [...(X.v[i - 1] || []), ...(X.v[i] || [])].forEach((b) => (d = Math.max(d, b))); return d; });
    let P = Array(n).fill(true);
    for (let k = 0; k < 5; k++) {
      const O = X.l.map((li, i) => { const c = li.c[k]; let ok; if (!c) ok = k >= fin[i]; else if (c.t === "f") ok = true; else { const val = lit(E, c.v); if (c.t === "no") ok = val; else if (c.t === "nf") ok = !val; else { const f = E.front(`${r}.${i}.${k}`, val); ok = c.t === "p" ? f[0] : f[1]; } } return P[i] && ok; });
      // les lignes reliées à la borne k + 1 : même valeur dans tout le groupe
      const G = O.map((_, i) => i); for (let i = 0; i + 1 < n; i++) if ((X.v[i] || []).includes(k + 1)) G[i + 1] = G[i];
      P = O.map((_, i) => O.some((o, j) => o && G[j] === G[i]));
    }
    X.l.forEach((li, i) => { const s = li.s, p = P[i]; if (!s) return; const m = s.v && /(\d+)$/.exec(s.v), num = m ? +m[1] : 0; if (s.t === "bob") ecr(E, s.v, p); else if (s.t === "s") { if (p) ecr(E, s.v, true); } else if (s.t === "r") { if (p) { if (s.v === "%C0") { if (E.C[0]) E.C[0].v = 0; } else ecr(E, s.v, false); } } else if (s.t === "ton") E.ton(num, p, s.p * 1000); else if (s.t === "tof") E.tof(num, p, s.p * 1000); else if (s.t === "ctu") E.ctu(num, p, s.p, false); else if (s.t === "ana" && p) E.aq = s.x; });
  }); }) };
}
/* ---------- expressions communes : logigramme, texte structuré, réceptivité ---------- */
let idf = 0, pris;
function expr(p, langue) {
  const k = p <= 0 || al() < 0.2 ? "var" : un(langue === "fbd" ? ["et", "et", "ou", "ou", "xor", "non", "fm", "fd", "sr", "rs", "ton", "tof", "ctu", "cmp"] : langue === "st" ? ["et", "et", "ou", "ou", "xor", "non", "fm", "fd", "cmp"] : ["et", "et", "ou", "ou", "non"]);
  if (k === "var") return { k, v: un(langue === "g" ? VAR.slice(0, 4) : VAR), n: langue === "fbd" && al() < 0.3 };
  if (k === "cmp") return { k, op: un(["=", "<>", "<", ">", "<=", ">="]), x: ent(0, 4) };
  if (k === "ton" || k === "tof") { if (!pris.tm.length) return { k: "var", v: "%I0.0" }; return { k, num: pris.tm.pop(), p: un([0.5, 1, 2]), a: [expr(p - 1, langue)] }; }
  if (k === "ctu") { if (!pris.c.length) return { k: "var", v: "%I0.1" }; return { k, num: pris.c.pop(), p: ent(1, 4), a: [expr(p - 1, langue), expr(p - 1, langue)] }; }
  const n = k === "non" || k === "fm" || k === "fd" ? 1 : k === "et" || k === "ou" ? ent(2, langue === "st" ? 2 : 4) : 2;
  return { k, id: ++idf, a: Array.from({ length: n }, () => expr(p - 1, langue)) };
}
function val(E, e) {
  if (e.k === "var") return e.n ? !lit(E, e.v) : lit(E, e.v);
  if (e.k === "cmp") { const v = E.cv(0), x = e.x; return { "=": v === x, "<>": v !== x, "<": v < x, ">": v > x, "<=": v <= x, ">=": v >= x }[e.op]; }
  const a = e.a.map((x) => val(E, x));
  if (e.k === "et") return a.every((x) => x); if (e.k === "ou") return a.some((x) => x); if (e.k === "xor") return a[0] !== a[1]; if (e.k === "non") return !a[0];
  if (e.k === "fm") return E.front("f" + e.id, a[0])[0]; if (e.k === "fd") return E.front("f" + e.id, a[0])[1];
  if (e.k === "sr") { let q = !!E.B[e.id]; q = a[0] || (q && !a[1]); E.B[e.id] = q; return q; }
  if (e.k === "rs") { let q = !!E.B[e.id]; q = !a[1] && (a[0] || q); E.B[e.id] = q; return q; }
  if (e.k === "ton") { E.ton(e.num, a[0], e.p * 1000); return E.q(e.num); } if (e.k === "tof") { E.tof(e.num, a[0], e.p * 1000); return E.q(e.num); }
  if (e.k === "ctu") { E.ctu(e.num, a[0], e.p, a[1]); return E.at(e.num); }
}
const enBloc = (e) => (e.k === "var" ? Object.assign({ t: "var", v: e.v }, e.n ? { n: 1 } : {}) : e.k === "cmp" ? { t: "cmp", v: "%C0.V", op: e.op, x: e.x } : Object.assign({ t: e.k, a: e.a.map(enBloc) }, e.num != null ? { v: (e.k === "ctu" ? "%C" : "%TM") + e.num, p: e.p } : {}));
const enST = (e) => (e.k === "var" ? e.v : e.k === "cmp" ? `(%C0.V ${e.op} ${e.x})` : e.k === "non" ? `NOT (${enST(e.a[0])})` : e.k === "fm" ? `RE(${enST(e.a[0])})` : e.k === "fd" ? `FE(${enST(e.a[0])})` : "(" + e.a.map(enST).join(` ${{ et: un(["AND", "&", "and"]), ou: "OR", xor: "XOR" }[e.k]} `) + ")");
function fbd() {
  pris = { tm: [0, 1], c: [0] }; const RS = Array.from({ length: ent(1, 5) }, () => ({ s: al() < 0.7 ? { t: "bob", v: un(["%M0", "%M1", "%Q0.0", "%Q0.1", "%Q0.2"]) } : { t: un(["s", "r"]), v: un(["%M0", "%M1", "%Q0.0", "%Q0.1"]) }, x: expr(3, "fbd") }));
  return { prog: { lang: "fbd", noms: {}, fbd: RS.map((r) => ({ com: "", s: r.s, e: enBloc(r.x) })) }, ref: Ref((E) => RS.forEach((r) => { const v = val(E, r.x); if (r.s.t === "bob") ecr(E, r.s.v, v); else if (v) ecr(E, r.s.v, r.s.t === "s"); })) };
}
function st() {
  const L = [], n = ent(1, 6); let tm = [0, 1], c = [0]; const V = ["%M0", "%M1", "%Q0.0", "%Q0.1", "%Q0.2"];
  const inst = (p) => { const r = al(); pris = { tm: [], c: [] };
    if (r < 0.15 && tm.length) { const k = un(["ton", "tof"]), num = tm.pop(), e = expr(2, "st"), d = un([[0.5, "T#500MS"], [1, "T#1S"], [2.5, "T#2S500MS"], [2, "2"]]); return { t: `${k.toUpperCase()}(%TM${num}, ${enST(e)}, ${d[1]});`, f: (E) => E[k](num, val(E, e), d[0] * 1000) }; }
    if (r < 0.25 && c.length) { const num = c.pop(), e = expr(2, "st"), z = expr(1, "st"), q = ent(1, 4); return { t: `CTU(%C${num}, ${enST(e)}, ${enST(z)}, ${q});`, f: (E) => { const a = val(E, e), b = val(E, z); E.ctu(num, a, q, b); } }; }
    if (r < 0.5 && p > 0) { const cs = Array.from({ length: ent(1, 3) }, () => ({ e: expr(1, "st"), l: Array.from({ length: ent(1, 2) }, () => inst(p - 1)) })), si = al() < 0.5 ? [inst(p - 1)] : null; return { t: cs.map((x, i) => `${i ? "ELSIF" : "IF"} ${enST(x.e)} THEN\n${x.l.map((y) => y.t).join("\n")}\n`).join("") + (si ? `ELSE\n${si[0].t}\n` : "") + "END_IF;", f: (E) => { for (const x of cs) if (val(E, x.e)) { x.l.forEach((y) => y.f(E)); return; } if (si) si[0].f(E); } }; }
    const v = un(V), e = expr(2, "st"); return { t: `${v} := ${enST(e)};`, f: (E) => ecr(E, v, val(E, e)) }; };
  for (let i = 0; i < n; i++) L.push(inst(2));
  return { prog: { lang: "st", noms: {}, st: L.map((x) => x.t).join("\n") }, ref: Ref((E) => L.forEach((x) => x.f(E))) };
}
/* ---------- la comparaison ---------- */
let faux = 0, pas = 0, inst = 0;
for (const [nom, f] of [["ladder", ladder], ["logigramme", fbd], ["texte structuré", st]]) {
  let ko = 0, instL = 0;
  for (let i = 0; i < N; i++) {
    const { prog, ref } = f(), A = SA.creerAutomate(prog);
    if (A.erreurs.length) { console.log(nom, "erreur de compilation", A.erreurs[0].texte, prog.st || ""); ko++; continue; }
    let t = 0; const I = Array(8).fill(false); let mal = null;
    for (let k = 0; k < 60 && !mal; k++) {
      // soit une entrée change, soit on avance jusqu'à la prochaine fin de temporisation (comme la simulation)
      const p = A.prochain(), d = un([50, 100, 250, 500, 1000]);
      if (Number.isFinite(p) && p - t <= d) t = p; else { t += d; if (al() < 0.75) { const n = ent(0, 3); I[n] = !I[n]; } }
      A.scan(I, t); ref.scan(I, t); pas++; const e = A.etat();
      if (e.instable || ref.inst) { instL++; if (e.instable !== ref.inst) mal = "instable d'un seul côté"; break; }
      const a = JSON.stringify([e.Q, e.M.slice(0, 8), e.aq, e.C[0].v, e.TM[0].q, e.TM[1].q]), b = JSON.stringify([ref.Q, ref.M.slice(0, 8), ref.aq, ref.cv(0), ref.q(0), ref.q(1)]);
      if (a !== b) mal = `t = ${t}\n   site ${a}\n   réf. ${b}`;
    }
    if (mal) { ko++; if (ko <= 2) console.log(nom, "ÉCART", mal, "\n", JSON.stringify(prog).slice(0, 1500)); }
  }
  console.log(`${nom} : ${N} programmes, ${ko} écart(s), ${instL} oscillant(s) des deux côtés`); faux += ko; inst += instL;
}
console.log(`${pas} instants comparés, ${faux} écart(s)`);
/* ---------- les fautes de texte structuré : [ce que l'élève écrit, un mot attendu dans l'explication ; "" : c'est juste] ---------- */
const NOMS = { "%I0.0": "S1", "%I0.1": "S2", "%I0.2": "F1", "%Q0.0": "KM1", "%Q0.1": "H1" };
const FAUTES = [
  ["KM1 := (S2 OU KM1) AND S1;", "s'écrit OR"],
  ["KM1 := S2 ET S1;", "s'écrit AND"],
  ["KM1 := NON S1;", "s'écrit NOT"],
  ["SI S2 ALORS KM1 := 1; FIN_SI;", "s'écrit IF"],
  ["KM1 := S2 . S1;", "un ET s'écrit AND"],
  ["KM1 := S2 + S1;", "un OU s'écrit OR"],
  ["KM1 := S2 * S1;", "un ET s'écrit AND"],
  ["KM1 := S2 | S1;", "un OU s'écrit OR"],
  ["KM1 := !S1;", "un NON s'écrit NOT"],
  ["KM1 := /S1;", "un NON s'écrit NOT"],
  ["KM1 = S2;", "c'est « := »"],
  ["S2 := 1;", "n'écrit pas dans une entrée"],
  ["KM1 := S2 OR;", "manque une valeur"],
  ["KM1 := OR S2;", "n'est pas à sa place"],
  ["IF S2 KM1 := 1; END_IF;", "THEN"],
  ["IF S2 THEN KM1 := 1 END_IF;", "manque « ; »"],
  ["IF %TM0 THEN KM1 := 1; END_IF;", "n'est lancée par aucune"],
  ["TON(%TM0, S2, 3s); KM1 := %TM0;", "T#3S"],
  ["KM1 := S2 AND (S1;", "parenthèse"],
  ["KM1 := S2 OR S1", "manque « ; »"],
  ["SET KM1;", "KM1 := 1;"],
  ["CTU(%C0, S2, 3); KM1 := %C0;", "quatre choses"],
  ["KM1 := %C0.V >= 3;", "n'est compté par aucun"],
  ["%QW0 := 7,5;", "avec un point"],
  ["KM1 := S2 & S1;", ""],
  ["KM1 := S2 and not s1;", ""],
  ["TON(%TM0, S2, 3); KM1 := %TM0.Q;", ""],
  ["KM1 := TRUE;", ""],
  ["KM1 := S2;;", ""],
  ["KM1 := RE(S2);", ""],
  ["AQ0 := 5;", ""],
  ["%QW0 := 7.5;", ""],
  ["IF S2 THEN\n  KM1 := 1;\nELSIF NOT S1 THEN\n  KM1 := 0;\nEND_IF;\nH1 := KM1;", ""],
];
let muettes = 0;
for (const [t, mot] of FAUTES) {
  const a = SA.analyser(SA.validerProg({ lang: "st", st: t, noms: NOMS }), 8, 8), L = a.erreurs.concat(a.alertes).map((e) => e.texte).join(" | ");
  if (mot ? !L.includes(mot) : L) { muettes++; console.log("À REVOIR", t.replace(/\n/g, " "), "→", L || "accepté"); }
}
console.log(`${FAUTES.length} écritures relues, ${muettes} à revoir`);
process.exit(faux || muettes ? 1 : 0);
