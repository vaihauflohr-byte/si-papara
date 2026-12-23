#!/usr/bin/env python3
"""Contrôle des DS blancs (entrainements/ds-blanc.html) : des centaines de jeux de valeurs recalculés dans un vrai navigateur.

    python3 -m http.server 8766 --bind 127.0.0.1      (dans le dossier du site, une autre fenêtre)
    python3 outils/essais/ds-blanc.py [sujet ou « tous »] [nombre de tirages] [dossier des captures]

    python3 outils/essais/ds-blanc.py ds06 300 captures

Pour chaque tirage : les réponses sont des nombres, les textes n'ont pas de trou (NaN, undefined), le total fait 20,
le barème de chaque question fait ses points, et chaque critère s'appuie sur des cases qui existent.
Le bilan donne aussi les conclusions tombées dans un sens et dans l'autre : si l'une ne sort jamais, le tirage est à revoir.
Avec un dossier de captures : le sujet et le corrigé, avec les valeurs du premier essai.
"""
import asyncio, os, sys
from playwright.async_api import async_playwright

QUI = sys.argv[1] if len(sys.argv) > 1 else "tous"
N = int(sys.argv[2]) if len(sys.argv) > 2 else 300
DOS = sys.argv[3] if len(sys.argv) > 3 else ""
URL = os.environ.get("SITE", "http://127.0.0.1:8766/") + "entrainements/ds-blanc.html"
CONF = "window.SIP_CONFIG = { supabaseUrl: '', supabaseAnonKey: '', etablissement: 'LPO Papara' };"

ALEA = "const alea = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };"

CONTROLE = """([id, N]) => { %s
  const S = DSB_SUJETS.find((s) => s.id === id), ko = {}, note = (x) => { ko[x] = (ko[x] || 0) + 1; }, choix = {}, vus = new Set(); let ref = 0;
  const trou = /NaN|undefined|Infinity|\\[object/;
  for (let k = 0; k <= N; k++) {
    const P = k ? S.tirage(alea(k * 7919)) : Object.assign({}, S.REF), j = JSON.stringify(P); if (k && j === JSON.stringify(S.REF)) ref++; vus.add(j);
    const m = S.make(P), Q = m.DS.parties.flatMap((x) => x.questions);
    if (Math.abs(Q.reduce((a, q) => a + q.pts, 0) - 20) > 1e-9) note('le total ne fait pas 20');
    if (trou.test(JSON.stringify(m.DS.presentation) + m.DS.parties.map((x) => x.intro).join(''))) note('un trou dans le sujet');
    Q.forEach((q) => {
      if (Math.abs(q.ind.reduce((a, i) => a + i.p, 0) - q.pts) > 1e-9) note(q.n + ' : le barème ne fait pas les points');
      const t = q.q + q.rep + q.err + q.ind.map((i) => i.h).join(''); if (trou.test(t)) note(q.n + ' : un trou dans le texte');
      (q.champs || []).forEach((c) => {
        if (c.type === 'nombre' && !isFinite(c.val)) note(q.n + ' : ' + c.id + ' n\\'est pas un nombre');
        if (c.type === 'choix') { if (!(c.bonne >= 0 && c.bonne < c.options.length)) note(q.n + ' : ' + c.id + ' sans bonne réponse'); else { const z = q.n + ' : ' + c.options[c.bonne].replace(/\\d+(?:,\\d+)?/g, '…'); choix[z] = (choix[z] || 0) + 1; } }
      });
      q.ind.forEach((i) => (i.champs || []).forEach((x) => { if (!q.champs.some((c) => c.id === x)) note(q.n + ' : case absente ' + x); }));
    });
  }
  return { ko, ref, vus: vus.size, choix }; }""" % ALEA

PAGE = """(id) => { const S = DSB_SUJETS.find((s) => s.id === id), m = S.make(S.REF), D = m.DS;
  const defs = [...document.querySelectorAll('svg')].find((s) => s.querySelector('defs marker')), M = defs ? defs.outerHTML : '';
  const q = (x) => `<section class="q"><div class="q-tete"><span class="q-n">Q ${x.n}</span><span class="q-pts">${x.pts} pt</span></div><div class="q-txt">${x.q}</div></section>`;
  const r = (x) => `<h3>Q ${x.n}</h3><div class="corr">${x.rep}<p><b>Erreur fréquente :</b> ${x.err}</p><ul>${x.bareme.map((b) => `<li>${b[0]} : ${b[1]} pt</li>`).join('')}</ul></div>`;
  const pres = [].concat(D.presentation || []).map((x) => typeof x === 'string' ? x : Object.values(x).join('')).join('');
  window.__p = { sujet: M + pres + D.parties.map((p) => `<h2>${p.titre || ''}</h2>${p.intro || ''}` + p.questions.map(q).join('')).join(''), corrige: M + D.parties.map((p) => `<h2>${p.titre || ''}</h2>` + p.questions.map(r).join('')).join('') };
  return Object.keys(window.__p); }"""


async def main():
    mauvais = 0
    async with async_playwright() as pw:
        exe = os.environ.get("CHROME")
        nav = await pw.chromium.launch(**({"executable_path": exe, "args": ["--no-sandbox"]} if exe else {}))
        ctx = await nav.new_context(viewport={"width": 1100, "height": 900}, service_workers="block")
        await ctx.route("**/config.js*", lambda r: r.fulfill(body=CONF, content_type="application/javascript"))
        page = await ctx.new_page(); page.on("pageerror", lambda e: print("ERREUR", e))
        await page.goto(URL, wait_until="load"); await page.wait_for_function("window.DSB_SUJETS && DSB_SUJETS.length")
        for i in ([QUI] if QUI != "tous" else await page.evaluate("DSB_SUJETS.map((s) => s.id)")):
            r = await page.evaluate(CONTROLE, [i, N]); mauvais += len(r["ko"])
            print(f"{i} : {r['vus']} jeux de valeurs différents sur {N + 1}, {r['ref']} retour(s) aux valeurs du premier essai :", "tout est bon" if not r["ko"] else r["ko"])
            for z, n in sorted(r["choix"].items()):
                print(f"   {n:5d}  {z}")
            if DOS:
                os.makedirs(DOS, exist_ok=True)
                for quoi in await page.evaluate(PAGE, i):
                    await page.evaluate("(k) => { document.body.innerHTML = `<main class=\"wrap\" style=\"max-width:820px;margin:auto;padding:16px\"><div class=\"feuille\">${window.__p[k]}</div></main>`; }", quoi)
                    await page.wait_for_timeout(200); await page.screenshot(path=f"{DOS}/{i}-{quoi}.png", full_page=True)
                await page.reload(wait_until="load"); await page.wait_for_function("window.DSB_SUJETS && DSB_SUJETS.length")
        await nav.close()
    sys.exit(1 if mauvais else 0)

asyncio.run(main())
