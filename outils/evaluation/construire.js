/* Fabrique entrainements/bac-outils.js : les outils communs des questions du bac (dessins, documents, tirages, liste des réservoirs),
   recopiés tels quels de entrainements/bac-si.html. L'évaluation en classe (entrainements/evaluation.html) s'en sert pour tirer
   exactement les mêmes questions que l'entraînement en ligne.
     node outils/evaluation/construire.js              écrit entrainements/bac-outils.js
     node outils/evaluation/construire.js --verifier   dit seulement s'il est à jour (code de sortie 1 sinon)
   À relancer après toute modification des outils ou de RESERVES dans bac-si.html (nouvelle notion, nouveau dessin commun). */
const fs = require('fs'), path = require('path'), DEPOT = path.resolve(__dirname, '..', '..');
const PAGE = path.join(DEPOT, 'entrainements/bac-si.html'), CIBLE = path.join(DEPOT, 'entrainements/bac-outils.js');
const s = fs.readFileSync(PAGE, 'utf8'), DEBUT = '/* ===== outils ===== */', FIN = '/* ===== application ===== */';
const i = s.indexOf(DEBUT), j = s.indexOf(FIN, i);
if (i < 0 || j < 0) { console.error('repères introuvables dans bac-si.html : ' + DEBUT + ' … ' + FIN); process.exit(2); }
const corps = s.slice(i, j).replace(/\n{3,}/g, '\n\n').trimEnd();
const texte = `/* =====================================================================
   SI Papara — les outils communs des questions du bac, pour l'évaluation en classe (entrainements/evaluation.html).
   FICHIER FABRIQUÉ par outils/evaluation/construire.js à partir de entrainements/bac-si.html : ne pas le modifier à la main.
   Les questions elles-mêmes sont dans entrainements/bac/*.js, chargées à la demande (chargerReserve).
   ===================================================================== */
${corps}
`;
const avant = fs.existsSync(CIBLE) ? fs.readFileSync(CIBLE, 'utf8') : '';
if (avant === texte) console.log('bac-outils.js est à jour');
else if (process.argv.includes('--verifier')) { console.log('bac-outils.js n\'est plus à jour : node outils/evaluation/construire.js'); process.exit(1); }
else { fs.writeFileSync(CIBLE, texte); console.log(`bac-outils.js écrit : ${Math.round(texte.length / 1024)} ko`); }
