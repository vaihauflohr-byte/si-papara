#!/usr/bin/env python3
"""Les vraies barres de défilement de Windows : elles prennent 15 pixels, alors que les navigateurs des essais les cachent.

    python3 outils/essais/barres.py                      toutes les pages, à la taille du PC du professeur (1466 × 651), à 125 % et sur 1024 pixels
    python3 outils/essais/barres.py entrainements/tracer.html TSI       une seule page

Il dit où une barre horizontale apparaît (souvent parce que la verticale a pris sa place) et où une boîte défile pour quelques pixels.
"""
import asyncio, sys
from playwright.async_api import async_playwright
import commun

TAILLES = ((1466, 651), (1173, 521), (1024, 700))
PAGES = [("index.html", n) for n in ("TSI", "BTS1-STI", "BTS2-STI", "2SI", "1SI", "")] + [("index.html#/" + x, "TSI") for x in ("cours", "fiches", "notes")] + [("entrainements/" + x, n) for x, n in (
    ("tracer.html", "TSI"), ("multiphysique.html", "TSI"), ("2si-planeur.html", "2SI"), ("2si-defis.html", "2SI"), ("2si-defis-papier.html", "2SI"), ("banc-essai.html", "TSI"), ("bac-si.html", "TSI"), ("ds-blanc.html", "TSI"),
    ("bts-chantier.html", "BTS2-STI"), ("bts-dossier.html", "BTS1-STI"), ("bts-e4.html", "BTS2-STI"), ("bts-projets.html", "BTS2-STI"), ("bts-u4-atelier.html", "BTS1-STI"), ("robots.html", "2SI"), ("telecommande.html", "2SI"), ("evaluation.html", "2SI"),
    ("schemas.html", "BTS1-STI"), ("schemas.html#exemple=tri-surveille", "BTS1-STI"), ("schemas.html#defi=d20-feux", "BTS1-STI"), ("schemas.html#depannage=p2-signalisation", "BTS1-STI"), ("schemas.html#lecture=l5-barriere", "BTS1-STI"), ("schemas.html#service=ms1-pompe", "BTS1-STI"),
    ("usine.html", "BTS2-STI"), ("usine.html#mission=tri1", "BTS1-STI"), ("usine.html#pannes", "BTS1-STI"), ("usine.html#construire", "BTS1-STI"))]
JS = """() => { const R = []; for (const e of document.querySelectorAll('*')) { const s = getComputedStyle(e); if (!/auto|scroll/.test(s.overflowX + s.overflowY)) continue; const r = e.getBoundingClientRect(); if (r.width < 40 || r.height < 20 || r.bottom < 0 || r.right < 0) continue;
    const px = (k) => parseFloat(s[k]) || 0, v = e.offsetWidth - e.clientWidth - px('borderLeftWidth') - px('borderRightWidth'), h = e.offsetHeight - e.clientHeight - px('borderTopWidth') - px('borderBottomWidth'), dx = e.scrollWidth - e.clientWidth, dy = e.scrollHeight - e.clientHeight;
    if ((h > 5 && dx > 0) || (v > 5 && dy > 0 && dy < 18)) R.push(`${e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + String(e.className.baseVal == null ? e.className : e.className.baseVal).split(' ')[0]} (${Math.round(r.width)} × ${Math.round(r.height)}) : dépasse de ${h > 5 ? dx + ' en largeur' : dy + ' en hauteur'}`); }
  const d = document.documentElement; if (innerHeight - d.clientHeight > 5) R.push('toute la page : dépasse de ' + (d.scrollWidth - d.clientWidth) + ' en largeur'); return R; }"""


async def main():
    L = [(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "TSI")] if len(sys.argv) > 1 else PAGES; ko = 0; commun.servir()
    async with async_playwright() as pw:
        nav = await pw.chromium.launch(ignore_default_args=["--hide-scrollbars"])
        for l, h in TAILLES:
            for u, n in L:
                g = await commun.page(nav, L=l, H=h, niveau=n); await g.goto(commun.URL + u); await g.wait_for_timeout(1000)
                for x in await g.evaluate(JS): ko += 1; print(f"{l} × {h}  {u} {n} : {x}")
                await g.context.close()
        await nav.close()
    print(f"{len(L)} pages, {len(TAILLES)} tailles : {ko} barre(s) de trop"); raise SystemExit(1 if ko else 0)


if __name__ == "__main__": asyncio.run(main())
