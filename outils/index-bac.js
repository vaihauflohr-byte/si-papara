/* =====================================================================
   SI Papara — le sommaire des fiches et des cours de Terminale, des cours de BTS et de Seconde (22 décembre 2026)
   Le tableau de bord a seulement besoin de savoir quelles fiches et quels cours existent, et leur titre. Ce script lit les vrais
   fichiers et écrit contenu/index-bac.js, contenu/index-bts.js et contenu/index-2si.js, tout petits ; les fiches et les cours complets n'arrivent qu'après (assets/charger.js).
     node outils/index-bac.js              → refait les trois sommaires (à lancer après chaque nouvelle fiche ou nouveau cours)
     node outils/index-bac.js --verifier   → dit seulement s'il est à jour
   ===================================================================== */
const fs = require("fs"), path = require("path"), vm = require("vm");
const RACINE = path.join(__dirname, ".."), lire = (f) => fs.readFileSync(path.join(RACINE, f), "utf8");
const fenetre = { SIP: { session: { get: () => null } } };
const monde = vm.createContext({ window: fenetre, SIP: fenetre.SIP, URL, console, location: { href: "http://si/" }, document: { currentScript: { src: "http://si/assets/charger.js" } }, navigator: {} });
vm.runInContext(lire("assets/charger.js"), monde);
const SIP = fenetre.SIP;
["contenu/fiches-bac.js", ...new Set([...SIP.charger.liste("cours"), ...SIP.charger.liste("cours BTS"), ...SIP.charger.liste("cours 2SI")].filter((f) => /^(contenu\/cours-|assets\/cours-outils)/.test(f)))].forEach((f) => vm.runInContext(lire(f), monde, { filename: f }));
const lignes = (o, f) => Object.keys(o).map((id) => `    ${JSON.stringify(id)}: ${JSON.stringify(f(o[id]))}`).join(",\n");
const texte = `/* SI Papara — sommaire des fiches et des cours de Terminale : FAIT PAR outils/index-bac.js, ne pas modifier à la main.
   Les vrais contenus : contenu/fiches-bac.js et contenu/cours-*.js. Après une nouvelle fiche ou un nouveau cours : node outils/index-bac.js */
window.SIP = window.SIP || {};
SIP.INDEX_BAC = {
  fiches: {
${lignes(SIP.FICHES_BAC, (F) => ({ titre: F.titre }))}
  },
  cours: {
${lignes(SIP.COURS_BAC, (C) => ({ titre: C.titre, sous: C.sous || "", n: C.ecrans.length }))}
  }
};
`;
const texteBTS = `/* SI Papara — sommaire des cours de BTS : FAIT PAR outils/index-bac.js, ne pas modifier à la main.
   Les vrais contenus : contenu/cours-bts1.js et contenu/cours-bts2.js, un cours par module de questions (même identifiant). */
window.SIP = window.SIP || {};
SIP.INDEX_BTS = {
${lignes(SIP.COURS_BTS || {}, (C) => ({ titre: C.titre, sous: C.sous || "", n: C.ecrans.length }))}
};
`;
const texte2SI = `/* SI Papara — sommaire des cours de Seconde : FAIT PAR outils/index-bac.js, ne pas modifier à la main.
   Les vrais contenus : contenu/cours-2si-planeur.js, contenu/cours-2si.js et contenu/cours-2si-champs.js, un cours par module de questions (même identifiant). */
window.SIP = window.SIP || {};
SIP.INDEX_2SI = {
${lignes(SIP.COURS_2SI || {}, (C) => ({ titre: C.titre, sous: C.sous || "", n: C.ecrans.length }))}
};
`;
const SORTIES = [["contenu/index-bac.js", texte], ["contenu/index-bts.js", texteBTS], ["contenu/index-2si.js", texte2SI]].map(([f, t]) => { const p = path.join(RACINE, f); return { p, t, ok: fs.existsSync(p) && fs.readFileSync(p, "utf8") === t }; }), bon = SORTIES.every((x) => x.ok);
if (process.argv.includes("--verifier")) { console.log(bon ? "à jour" : "PAS À JOUR : node outils/index-bac.js"); process.exit(bon ? 0 : 1); }
SORTIES.forEach((x) => fs.writeFileSync(x.p, x.t));
console.log(`Terminale : ${Object.keys(SIP.FICHES_BAC).length} fiches, ${Object.keys(SIP.COURS_BAC).length} cours ; BTS : ${Object.keys(SIP.COURS_BTS || {}).length} cours ; Seconde : ${Object.keys(SIP.COURS_2SI || {}).length} cours${bon ? " (rien de changé)" : ""}`);
