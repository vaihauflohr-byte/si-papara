#!/usr/bin/env python3
"""Fabrique les PDF des défis sans ordinateur (Seconde SI) à partir de la page du site.

    python3 -m http.server 8766 --bind 127.0.0.1        (dans le dossier du site, une autre fenêtre)
    python3 outils/defis-papier/pdf.py                  les trois fiches, dans telechargements/defis/
    python3 outils/defis-papier/pdf.py --tout x.pdf     en plus : les trois fiches et le mémo du professeur, dans x.pdf

À relancer après chaque changement de entrainements/defis-papier/ (fiches.js, dessins.js, papier.css).
Le script refuse une feuille qui déborde : une fiche = deux pages A4, ni plus ni moins.
"""
import asyncio, os, sys
from playwright.async_api import async_playwright

ICI = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
URL = "http://127.0.0.1:8766/entrainements/2si-defis-papier.html"
DEBORDE = """() => [...document.querySelectorAll('.fp')].filter((f) => f.scrollHeight > f.clientHeight + 1 || [...f.querySelectorAll('td,th,p,li,figure')].some((e) => e.scrollWidth > e.clientWidth + 2)).map((f) => f.dataset.p)"""

async def main():
    tout = sys.argv[sys.argv.index("--tout") + 1] if "--tout" in sys.argv else None
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=["--no-sandbox"])
        c = await b.new_context(service_workers="block", viewport={"width": 1000, "height": 1200}); g = await c.new_page()
        await g.goto(URL); await g.wait_for_timeout(400); F = await g.evaluate("() => Object.values(DP.fiches).map((f) => [f.id, f.pdf, f.titre])")
        for id_, nom, titre in F + ([["tout", tout, "Trois défis sans ordinateur"]] if tout else []):
            await g.goto(URL + "#" + id_); await g.evaluate("() => document.fonts.ready"); await g.wait_for_timeout(350)
            trop = await g.evaluate(DEBORDE)
            if trop: sys.exit(f"{id_} : une page déborde ({', '.join(trop)}). Raccourcir le texte ou un dessin dans fiches.js.")
            f = nom if id_ == "tout" else os.path.join(ICI, "telechargements", "defis", nom)
            await g.pdf(path=f, prefer_css_page_size=True, print_background=True)
            print(f"{titre} : {os.path.relpath(f, ICI) if id_ != 'tout' else f}, {os.path.getsize(f) // 1024} Ko")
        await b.close()
asyncio.run(main())
