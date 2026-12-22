/* Vérifie les réservoirs de questions de « S'entraîner pour le bac » (entrainements/bac/*.js) dans la vraie page.
     node outils/bac-reserves/verifier.js              tire chaque générateur 40 fois : erreurs, valeurs folles, nombres de RESERVES à jour ?
     node outils/bac-reserves/verifier.js --ecrire     met à jour les lignes de RESERVES dans entrainements/bac-si.html (nombres, titre, fiche, tirage)
     node outils/bac-reserves/verifier.js --fichier=<nom>   seulement ce fichier de entrainements/bac/ (sans .js) ; il n'a pas besoin d'être déjà dans RESERVES
   Ajouter une notion : écrire entrainements/bac/<nom>.js (POOLS["<id>"]={1:[…],2:[…],3:[…],count,titre,fiche}), lancer avec --ecrire, puis mettre
   "enLigne": true à la notion dans contenu/bac-si.js. Il faut Playwright et Chrome (variables PLAYWRIGHT et CHROME pour changer leurs chemins). */
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require(process.env.PLAYWRIGHT || '/opt/npm-tools/node_modules/playwright'), DEPOT = path.resolve(__dirname, '..', '..'), PAGE = path.join(DEPOT, 'entrainements/bac-si.html');
const ECRIRE = process.argv.includes('--ecrire'), SEUL = (process.argv.find((a) => a.startsWith('--fichier=')) || '').slice(10), N = +((process.argv.find((a) => a.startsWith('--tirages=')) || '=40').split('=')[1]);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(DEPOT, decodeURIComponent(q.url.split('?')[0])); if (/config\.js$/.test(f) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); const B = `http://127.0.0.1:${srv.address().port}/entrainements/`;
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] }), p = await b.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => { window.requestIdleCallback = () => 0; });   // pas de chargement d'avance pendant la vérification
  await p.goto(B + 'bac-si.html', { waitUntil: 'load' });
  const F = SEUL ? [SEUL] : fs.readdirSync(path.join(DEPOT, 'entrainements/bac')).filter((f) => /\.js$/.test(f)).map((f) => f.slice(0, -3));
  const R = await p.evaluate(async ([F, N]) => {
    const res = { cles: {}, soucis: [], tirages: 0 }, txt = (h) => String(h == null ? '' : h).replace(/<[^>]*>/g, ' ');
    for (const f of F) {
      const avant = new Set(Object.keys(POOLS).filter((k) => !POOLS[k].attente));
      await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'bac/' + f + '.js'; s.onload = ok; s.onerror = () => ko(new Error('fichier ' + f)); document.head.appendChild(s); });
      for (const k of Object.keys(POOLS)) { const P = POOLS[k]; if (P.attente || avant.has(k)) continue;
        res.cles[k] = { f, n: [1, 2, 3].map((l) => (P[l] || []).length), c: P.count, v2: P.v2, titre: P.titre, fiche: P.fiche };
        for (const l of [1, 2, 3]) (P[l] || []).forEach((g, i) => { const vus = new Set(); for (let t = 0; t < N; t++) { res.tirages++; let A; try { A = genGroup(k, l, i); } catch (e) { vus.add('ERREUR ' + e.message); continue; }
          A.forEach((q, j) => { const T = [q.ctx0, q.ctx, q.q, q.data, q.expl, q.fig, q.unit, q.don, q.lire, q.met, q.piege, q.ret, q.modele, ...(q.ch || [])].map(txt).join(' '), ou = j ? ` (partie ${j + 1})` : '';
            if (/\bNaN\b|undefined|\[object|Infinity/.test(T)) vus.add('texte « ' + (T.match(/.{0,30}(NaN|undefined|\[object|Infinity).{0,20}/) || [''])[0] + ' »' + ou);
            if (q.type === 'ch') { if (!(q.ok >= 0 && q.ok < q.ch.length)) vus.add('bonne réponse absente' + ou); const u = new Set(q.ch.map((c) => String(c).replace(/\s+/g, ' ').trim())); if (u.size < q.ch.length) vus.add('deux choix identiques : ' + txt(q.ch.join(' | ')).slice(0, 90) + ou); if (q.ch.length < 2) vus.add('moins de deux choix' + ou); }
            else if (q.type !== 'red' && q.type !== 'trous') { if (typeof q.ans !== 'number' || !isFinite(q.ans)) vus.add('réponse non numérique : ' + q.ans + ou); }
            if (!q.q) vus.add('question vide' + ou); if (!q.expl && !q.met) vus.add('pas de correction' + ou); }); }
          vus.forEach((v) => res.soucis.push(`${k} niveau ${l} n° ${i} : ${v}`)); }); } }
    res.index = typeof RESERVES === 'undefined' ? null : RESERVES; return res; }, [F, N]);
  await b.close(); srv.close();
  const ligne = (k) => { const m = R.cles[k], o = { f: m.f, n: m.n }; if (m.c && JSON.stringify(m.c) !== '{"1":4,"2":4,"3":3}') o.c = m.c; if (m.v2) o.v2 = true; if (m.titre) o.titre = m.titre; if (m.fiche) o.fiche = m.fiche; return JSON.stringify(o); };
  const perimes = Object.keys(R.cles).filter((k) => JSON.stringify(R.index[k] || null) !== ligne(k));
  console.log(`${Object.keys(R.cles).length} réservoirs, ${R.tirages} tirages, ${R.soucis.length} souci(s)${errs.length ? ', erreurs de page : ' + errs.join(' | ') : ''}`); R.soucis.slice(0, 60).forEach((x) => console.log('  ' + x));
  if (perimes.length) { console.log('RESERVES à mettre à jour :', perimes.join(', '));
    if (ECRIRE) { let s = fs.readFileSync(PAGE, 'utf8'); const a = s.indexOf('const RESERVES={\n') + 17, z = s.indexOf('\n};', a), T = Object.assign({}, R.index); perimes.forEach((k) => (T[k] = JSON.parse(ligne(k)))); s = s.slice(0, a) + Object.keys(T).map((k) => `  ${JSON.stringify(k)}:${JSON.stringify(T[k])}`).join(',\n') + s.slice(z); fs.writeFileSync(PAGE, s); console.log('bac-si.html : RESERVES écrit'); } }
  else console.log('RESERVES est à jour'); process.exit(R.soucis.length ? 1 : 0);
})();
