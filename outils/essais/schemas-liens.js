/* Schéma simu : ce qui part dans un lien, un fichier ou « Mes schémas » revient-il entier ? node outils/essais/schemas-liens.js
   1. Chaque exemple, dépannage et défi passe par SchemasModele.valider (le contrôle d'un schéma reçu) : aucun réglage ne doit changer.
      Un nouveau réglage doit donc être déclaré dans TYPES[type].p (modele.js), et un texte de plus de 16 caractères dans LONGS.
   2. « Préparer un schéma à compléter » : l'essai tiré de chaque exemple (essaiAuto) doit réussir sur cet exemple. Sinon le professeur voit son
      corrigé refusé : essaiAuto() et constat() (moteur.js) ne lisent pas le même état pour une sorte d'appareil. */
const D = require("path").join(__dirname, "..", "..", "entrainements", "schemas"), R = (f) => require(require("path").join(D, f));
const M = R("modele.js"), MO = R("moteur.js"), X = R("exemples.js"); let ko = 0, n = 0, essais = 0;
const ecarts = (a, b, ch, O) => { if (a === b || O.length > 9) return; if (!a || !b || typeof a !== "object" || typeof b !== "object") { O.push(`${ch} : ${JSON.stringify(a)} → ${JSON.stringify(b)}`); return; } for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) ecarts(a[k], b[k], ch + "." + k, O); };
const TOUT = [...X.EXEMPLES.map((e) => ["exemple " + e.id, e.construire]), ...X.DEPANNAGES.map((d) => ["dépannage " + d.id, d.base]), ...X.DEFIS.filter((d) => d.depart).map((d) => ["défi " + d.id, d.depart])];
for (const [nom, f] of TOUT) {
  const s = f(); if (!s || !s.pieces) continue; n++; const a = JSON.parse(JSON.stringify(s)), b = JSON.parse(JSON.stringify(M.valider(JSON.parse(JSON.stringify(s))))), O = [];
  ecarts(a.pieces, b.pieces, "pieces", O); ecarts(a.fils, b.fils, "fils", O); if (O.length) { ko++; console.log("NON", nom, "\n     " + O.map((x) => { const m = /^pieces\.(\d+)/.exec(x), q = m && a.pieces[m[1]]; return x + (q ? ` (${q.type} ${q.ref})` : ""); }).join("\n     ")); }
}
for (const e of X.EXEMPLES) {
  const s = e.construire(), E = MO.essaiAuto(M.cloner(s)); if (!E.commandes.length) continue; essais++;
  const r = MO.scenario(M.cloner(s), E.etapes, { exige: E.exige }); if (!r.ok) { ko++; const x = r.etapes.find((q) => !q.ok); console.log("NON", "schéma à compléter " + e.id, ":", x.texte, "—", x.constat, "/", x.detail); }
}
console.log(ko ? `${ko} défaut(s)` : `tout est juste (${n} schémas relus, ${essais} essais de schéma à compléter)`); process.exit(ko ? 1 : 0);
