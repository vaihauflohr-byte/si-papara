// rend un SVG en PNG haute définition : node rendre_svg.js entree.svg sortie.png [echelle]
// (seulement quand le synoptique change : le PNG est rangé à côté du SVG, dans src/)
// ou toutes les figures de l'étape 2 : node rendre_svg.js out      (etude-*.svg → etude-*.png, à côté)
const { chromium } = require("playwright");   // npm : playwright
const fs = require("fs"), path = require("path");
(async () => {
  const a = process.argv[2], dossier = fs.statSync(a).isDirectory();
  const L = dossier ? fs.readdirSync(a).filter((f) => /^etude-.*\.svg$/.test(f)).map((f) => [path.join(a, f), path.join(a, f.replace(/svg$/, "png"))]) : [[a, process.argv[3]]];
  const k = +(process.argv[dossier ? 3 : 4] || 2), b = await chromium.launch();
  for (const [entree, sortie] of L) {
    const svg = fs.readFileSync(entree, "utf8"), m = svg.match(/viewBox="0 0 (\d+) (\d+)"/), w = +m[1], h = +m[2];
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: k });
    await p.setContent(`<html><body style="margin:0;background:#fff">${svg}</body></html>`);
    await p.screenshot({ path: sortie, clip: { x: 0, y: 0, width: w, height: h } });
    await p.close();
  }
  await b.close();
})();
