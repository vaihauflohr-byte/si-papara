/* =====================================================================
   SI Papara — le sommaire des fiches et des cours de Terminale (22 décembre 2026)
   Le tableau de bord a seulement besoin de savoir quelles fiches et quels cours existent, et leur titre. Ce script lit les vrais
   fichiers et écrit contenu/index-bac.js, tout petit ; les fiches et les cours complets n'arrivent qu'après (assets/charger.js).
     node outils/index-bac.js              → refait contenu/index-bac.js (à lancer après chaque nouvelle fiche ou nouveau cours)
     node outils/index-bac.js --verifier   → dit seulement s'il est à jour
   ===================================================================== */
const fs = require("fs"), path = require("path"), vm = require("vm");
const RACINE = path.join(__dirname, ".."), lire = (f) => fs.readFileSync(path.join(RACINE, f), "utf8");
const fenetre = { SIP: { session: { get: () => null } } };
const monde = vm.createContext({ window: fenetre, SIP: fenetre.SIP, URL, console, location: { href: "http://si/" }, document: { currentScript: { src: "http://si/assets/charger.js" } }, navigator: {} });
vm.runInContext(lire("assets/charger.js"), monde);
const SIP = fenetre.SIP;
["contenu/fiches-bac.js", ...SIP.charger.liste("cours").filter((f) => /^contenu\/cours-/.test(f))].forEach((f) => vm.runInContext(lire(f), monde, { filename: f }));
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
const sortie = path.join(RACINE, "contenu/index-bac.js"), avant = fs.existsSync(sortie) ? fs.readFileSync(sortie, "utf8") : "";
if (process.argv.includes("--verifier")) { console.log(avant === texte ? "à jour" : "PAS À JOUR : node outils/index-bac.js"); process.exit(avant === texte ? 0 : 1); }
fs.writeFileSync(sortie, texte);
console.log(`contenu/index-bac.js : ${Object.keys(SIP.FICHES_BAC).length} fiches, ${Object.keys(SIP.COURS_BAC).length} cours${avant === texte ? " (rien de changé)" : ""}`);
