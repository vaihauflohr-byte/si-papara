#!/usr/bin/env python3
"""Contrôle des dessins des questions : chaque question d'une classe, avec ses variantes, affichée dans un vrai navigateur.

    python3 outils/essais/images-cours.py [TSI, 2SI, 1SI, BTS1 ou BTS2] [jour ou nuit] [dossier des planches] [un bout du nom d'une série]

    python3 outils/essais/images-cours.py TSI nuit planches hacheur

Il dit quelles questions n'ont aucun dessin (ni dans l'énoncé, ni dans « Le mot à connaître »), quels textes d'un dessin sortent
de son cadre ou se superposent, où il manque un nombre (NaN, undefined), et quelles entrées des fichiers illus-…-cours.js et
illus-1si-meca.js ne correspondent plus à aucune question. Il cherche aussi deux pièges :
  - un nombre de l'énoncé qui change d'un tirage à l'autre et qu'on ne lit pas sur le dessin (le dessin dit peut-être un autre nombre) ;
  - une bonne réponse écrite sur le dessin, ou dans sa description, alors que les autres choix n'y sont pas.
Ces deux listes se relisent : une réponse peut être là exprès (une chaîne dont on cherche un bloc), un nombre peut être dessiné
sans être écrit (trois résistances, quatre cases). Avec un dossier : des planches, quatre questions de front, à regarder.
"""
import asyncio, os, sys
from playwright.async_api import async_playwright
import commun
commun.servir()          # le site est servi le temps de l'essai

CLASSE = sys.argv[1] if len(sys.argv) > 1 else "TSI"
CLASSE = {"BTS1": "BTS1-STI", "BTS2": "BTS2-STI"}.get(CLASSE, CLASSE)          # le nom de la classe dans le site
MODE = sys.argv[2] if len(sys.argv) > 2 else "jour"
DOS = sys.argv[3] if len(sys.argv) > 3 else ""
MOT = sys.argv[4] if len(sys.argv) > 4 else ""
URL = os.environ.get("SITE", "http://127.0.0.1:8766/") + "index.html"
CONF = "window.SIP_CONFIG = { supabaseUrl: '', supabaseAnonKey: '', etablissement: 'LPO Papara' };"
LARGE, PAS = 4 * 362 + 20, 1150

CONTROLE = """async ([classe, mot]) => {
  await SIP.charger(SIP.charger.serie(classe));
  const vus = [], sans = [], sansTexte = (h) => h.replace(/<svg[\\s\\S]*?<\\/svg>/g, ''), nombres = [], donnees = [];
  const net = (h) => String(h).replace(/<sub>(.*?)<\\/sub>/g, '$1').replace(/<\\/?tspan[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|[\\u00a0\\u202f]/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\\u200b/g, '').replace(/\\s+/g, ' ').trim();
  const lesNombres = (s) => [...new Set(s.replace(/(\\d) (?=\\d{3}(?!\\d))/g, '$1').match(/\\d+(?:[.,]\\d+)?/g) || [])];
  const dessin = (q) => { const S = q.enonce.match(/<svg[\\s\\S]*?<\\/svg>/g); return S ? net(S.map((s) => (s.match(/<text[\\s\\S]*?<\\/text>/g) || []).join(' | ')).join(' | ')) + ' | ' + (S.join(' ').match(/aria-label="([^"]*)"/g) || []).join(' | ') : ''; };
  const pieges = (nom, modele) => { const G = new Map(), dit = new Set();
    for (let k = 0; k < 40; k++) { const q = SIP.instancier(modele), d = dessin(q), txt = net(sansTexte(q.enonce)); if (!d) continue;
      if (!/<table/.test(q.enonce)) { const cle = txt.replace(/\\d+(?:[.,]\\d+)?/g, '#').replace(/# (?=#)/g, ''); if (!G.has(cle)) G.set(cle, []); G.get(cle).push([txt, lesNombres(txt), lesNombres(d), d.replace(/[\\s|]/g, '')]); }
      if (!q.choix || q.bonne === undefined) continue; const D = ' ' + d.toLowerCase().replace(/_/g, '') + ' ', t0 = txt.toLowerCase();
      const A = q.choix.map((c) => net(c).toLowerCase().replace(/_/g, '').replace(/\\(.*?\\)/g, '').replace(/^(un|une|le|la|les|des) |^l'/, '').replace(/\\s+/g, ' ').trim()), la = (a) => a.length > 2 && new RegExp('(^|[^a-zà-ÿ0-9,]|, )' + a.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&') + '($|[^a-zà-ÿ0-9,]|,[^0-9])').test(D), b = A[q.bonne];
      if (la(b) && A.filter((a) => la(a)).length < Math.min(3, A.length) && !t0.includes(b) && !dit.has(b)) { dit.add(b); donnees.push(nom + ' : ' + b + ' — « ' + txt.slice(0, 90) + ' »'); } }
    G.forEach((L) => { if (L.length < 3) return; const fixe = L[0][1].filter((x) => L.every((e) => e[1].includes(x))); for (const [txt, a, d, colle] of L) { const mq = a.filter((x) => !fixe.includes(x) && !d.includes(x) && !(x.length > 2 && colle.includes(x))); if (mq.length) { nombres.push(nom + ' : ' + mq.join(' ; ') + ' — « ' + txt.slice(0, 110) + ' »'); break; } } }); };
  for (const m of SIP.modulesDu(classe)) { if (mot && !m.id.includes(mot)) continue;
    (m.questions || []).forEach((modele, i) => { const V = new Map(); pieges(m.id + ', question ' + (i + 1), modele);          // une même question peut changer de texte : on garde un exemple de chaque
      for (let k = 0; k < 40; k++) { const q = SIP.instancier(modele), cle = sansTexte(q.enonce).replace(/[\\d,]+/g, '#'); if (!V.has(cle)) V.set(cle, q); }
      V.forEach((q) => { const nom = m.id + ', question ' + (i + 1); vus.push([nom, (q.notion || '') + q.enonce]);
        if (!/<svg|<table|<img/.test((q.notion || '') + q.enonce)) sans.push(nom + ' : ' + q.enonce.replace(/<[^>]+>/g, '').slice(0, 110)); }); }); }
  document.body.innerHTML = '<div style="display:grid;grid-template-columns:repeat(4,340px);gap:10px;padding:10px;background:var(--paper)">' + vus.map(([n, h]) => `<div data-n="${n}" style="border:1px solid #99a;padding:5px;font-size:12px;line-height:1.35;overflow:hidden"><small>${n}</small><div>${h}</div></div>`).join('') + '</div>';
  await new Promise((r) => setTimeout(r, 500));
  const ko = new Set();
  document.querySelectorAll('[data-n] svg').forEach((s) => { if (s.parentElement.closest('svg')) return;
    const n = s.closest('[data-n]').dataset.n, vb = s.viewBox.baseVal, M = s.getScreenCTM(); if (!M || !vb || !vb.width) return; const inv = M.inverse();
    if (/undefined|NaN/.test(s.outerHTML)) ko.add(n + ' : un nombre manque dans le dessin');
    const T = [...s.querySelectorAll('text')].filter((t) => t.textContent.trim()).map((t) => { const r = t.getBoundingClientRect(), a = new DOMPoint(r.left, r.top).matrixTransform(inv), b = new DOMPoint(r.right, r.bottom).matrixTransform(inv); return { x: t.textContent, x0: a.x - vb.x, y0: a.y - vb.y, x1: b.x - vb.x, y1: b.y - vb.y }; });
    T.forEach((t) => { if (t.x0 < -1 || t.x1 > vb.width + 1 || t.y0 < -2 || t.y1 > vb.height + 3) ko.add(n + ' : « ' + t.x + ' » sort du dessin'); });
    T.forEach((a, i) => T.slice(i + 1).forEach((b) => { if (Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 2 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 4) ko.add(n + ' : « ' + a.x + ' » passe sur « ' + b.x + ' »'); })); });
  return { n: vus.length, sans, ko: [...ko], perdues: SIP.ILLUS_SANS || [], nombres, donnees, h: document.documentElement.scrollHeight }; }"""


async def main():
    async with async_playwright() as pw:
        exe = os.environ.get("CHROME")
        nav = await pw.chromium.launch(**({"executable_path": exe, "args": ["--no-sandbox"]} if exe else {}))
        ctx = await nav.new_context(viewport={"width": LARGE, "height": 900}, service_workers="block", color_scheme="dark" if MODE == "nuit" else "light")
        await ctx.route("**/config.js*", lambda r: r.fulfill(body=CONF, content_type="application/javascript"))
        page = await ctx.new_page(); page.on("pageerror", lambda e: print("ERREUR", e))
        page.on("console", lambda m: print("CONSOLE", m.text) if m.type == "error" and "Failed to load" not in m.text else None)
        await page.goto(URL, wait_until="load")
        r = await page.evaluate(CONTROLE, [CLASSE, MOT])
        print(f"{CLASSE} : {r['n']} questions affichées, variantes comprises.")
        for titre, L in (("Sans aucun dessin", r["sans"]), ("Dessins à revoir", r["ko"]), ("Dessins qui ne correspondent plus à une question", r["perdues"]),
                         ("À relire : un nombre de l'énoncé qu'on ne lit pas sur le dessin", r["nombres"]), ("À relire : la bonne réponse est écrite sur le dessin", r["donnees"])):
            print(f"{titre} : {len(L)}")
            for x in L:
                print("   ", x)
        if DOS:
            os.makedirs(DOS, exist_ok=True)
            for k, y in enumerate(range(0, r["h"], PAS)):
                await page.screenshot(path=f"{DOS}/{CLASSE}-{MODE}-{k:02d}.png", full_page=True, clip={"x": 0, "y": y, "width": LARGE, "height": min(PAS, r["h"] - y)})
        await nav.close()
        sys.exit(1 if r["ko"] or r["perdues"] else 0)

asyncio.run(main())
