#!/usr/bin/env python3
"""Schéma simu : les machines en vraie 3D (entrainements/schemas/machine3d.js) disent-elles la même chose que le dessin ?

    python3 outils/essais/machines3d.py                    les six exemples (barrière, deux monte-charge, silo, deux stations)
    python3 outils/essais/machines3d.py spbe captures      un seul, avec une image « En grand » dans /tmp

Chaque chose qu'on peut toucher en 3D (badge, boutons d'étage, vannes, remorque, machinerie) est touchée à la souris : la simulation doit
réagir. Puis des commandes au hasard, et à chaque fois les capteurs et les lampes de la 3D comparés à ceux du dessin, qui reste derrière.
"""
import asyncio, random, sys
from playwright.async_api import async_playwright
import commun

ZONE = """(k) => { const v = SchemasMachine3D._test.vie, z = v.S.Z[k], r = document.querySelector('.m3-cv').getBoundingClientRect(), b = z.b, p = v.cam.ecran([(b[0] + b[1]) / 2, (b[2] + b[3]) / 2, (b[4] + b[5]) / 2]); return [r.left + p[0] * r.width, r.top + p[1] * r.height, z.tenir || z.clic]; }"""
ETAT = """() => { const s = SchemasAtelier.simulation().etat(), p = SchemasAtelier.schema().pieces.find((x) => SchemasMachine3D.types.includes(x.type)), o = Object.assign({}, s.pieces[p.id]); for (const k of ['pos', 'vit', 'voitures', 'tour', 'niv', 'puits', 'bassin', 'res']) delete o[k]; return JSON.stringify([o, Object.entries(s.appareils).filter(([k, a]) => a.appuye || a.maintenu).map((x) => x[0])]); }"""
ECARTS = """() => { const v = SchemasMachine3D._test.vie, K = [], svg = document.querySelector('#ma-svg'); if (!v) return ['la 3D a disparu'];
  for (const t of v.S.E) { const b = t.e.querySelector('b'), ref = b && t.e.classList.contains('pt') ? b.textContent : ''; if (!ref) continue; const la = t.e.classList.contains('on');
    for (const x of svg.querySelectorAll('.ma-fdc, .ma-lib, [data-tenir]')) { const n = x.tagName === 'text' ? x.textContent : [...x.querySelectorAll('.ma-ref')].map((q) => q.textContent).join(' '); if (!n.split(' ').includes(ref)) continue; if (x.classList.contains('on') !== la) K.push(ref + ' : 3D ' + la + ', dessin ' + !la); } }
  // ce que le dessin montre sans écrire le repère à côté : les portes, les vannes, les pompes
  const vu = (ref) => { const t = v.S.E.find((x) => x.e.classList.contains('pt') && x.e.querySelector('b') && x.e.querySelector('b').textContent === ref); return t && t.e.classList.contains('on'); }, P = v.S.P, dit = (ref, sel, c) => { const g = svg.querySelector(sel); if (!g || !ref || vu(ref) === undefined) return; const la = g.classList.contains(c || 'on'); if (vu(ref) !== la) K.push(ref + ' : 3D ' + !la + ', dessin ' + la); };
  dit(P.porte, '[data-f="p"]'); dit(P.porte1, '[data-f="p1"]'); dit(P.porte2, '[data-f="p2"]'); for (const k of [1, 2, 3]) { dit('V' + k, `[data-vanne="v${k}"]`, 'ouverte'); dit('P' + k, `[data-pompe="p${k - 1}"]`); dit(P['pompe' + k], `[data-pompe="${k - 1}"]`); }
  for (const f of v.S.feux) { const g = svg.querySelector('[data-feu="' + f.ref + '"]'), la = f.n.e > 0.1; if (g && g.classList.contains('on') !== la) K.push('lampe ' + f.ref + ' : 3D ' + la + ', dessin ' + !la); } return K; }"""
HASARD = """(r) => { const B = [...document.querySelectorAll('#sc-panneau button[data-e], .ma-armoire [data-tenir], .ma-armoire button, .ma-agir')].filter((b) => !b.disabled), b = B[Math.floor(r * B.length)]; if (!b) return; if (!b.dataset.tenir) return b.click();
  const p = (t) => b.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 1 })); p('pointerdown'); setTimeout(() => p('pointerup'), 300); }"""


CADRE = """(() => { const v = SchemasMachine3D._test.vie, cam = v.cam, mo = v.mo, b = mo.cadre || mo.boite, m = mo.marge || [0.1, 0.05]; let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
  for (let k = 0; k < 8; k++) { const p = cam.ecran([b[k & 1], b[2 + ((k >> 1) & 1)], b[4 + ((k >> 2) & 1)]]); if (!p) return 0; x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  if (x0 < m[0] - 0.01 || x1 > 1 - m[0] + 0.01 || y0 < m[1] - 0.01 || y1 > 1 - m[1] + 0.01) return 999; return Math.round(100 * Math.max((x1 - x0) / (1 - 2 * m[0]), (y1 - y0) / (1 - 2 * m[1]))); })()"""
async def main():
    A = [a for a in sys.argv[1:] if a != "captures"]; ko = 0; commun.servir()
    async with async_playwright() as pw:
        nav = await pw.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        for ex in A or ["barriere", "monte-charge", "mc-labo", "silo", "spbe", "station"]:
            g = await commun.page(nav, L=1466, H=768, mobile=False, niveau="BTS1-STI"); E = []; g.on("pageerror", lambda e: E.append(str(e)[:200]))
            await g.goto(commun.URL + "entrainements/schemas.html#exemple=" + ex); await g.wait_for_timeout(1200); await g.click("#sc-simuler")
            await g.wait_for_function("window.SchemasMachine3D && SchemasMachine3D._test.vie", timeout=20000); await g.wait_for_timeout(700); await g.click('[data-ma="grand"]'); await g.wait_for_timeout(900)
            n = await g.evaluate("SchemasMachine3D._test.vie.S.Z.length"); muettes = []
            cadre = await g.evaluate(CADRE)   # la machine doit remplir son cadre sans en sortir (28 décembre : un cadrage jamais appliqué la laissait toute petite)
            if not (85 <= cadre <= 101): E.append(f"cadrage : la machine remplit {cadre} % de son cadre")
            for k in range(n):
                x, y, quoi = await g.evaluate(ZONE, k); a = await g.evaluate(ETAT); await g.mouse.move(x, y); await g.mouse.down(); await g.wait_for_timeout(150); m = await g.evaluate(ETAT); await g.mouse.up(); await g.wait_for_timeout(500)
                if a == m == await g.evaluate(ETAT): muettes.append(quoi)
            R = random.Random(4); D = set()
            for _ in range(60): await g.evaluate(HASARD, R.random()); await g.wait_for_timeout(230); D.update(await g.evaluate(ECARTS))
            if "captures" in sys.argv: await g.screenshot(path=f"/tmp/machine3d-{ex}.png")
            print(f"{ex} : {n} chose(s) à toucher, {len(muettes)} sans effet {muettes or ''} ; {len(D)} écart(s) avec le dessin {sorted(D)[:5] or ''} ; {len(E)} erreur(s) {E[:2] or ''}", flush=True); ko += len(muettes) + len(D) + len(E); await g.context.close()
        await nav.close()
    print("tout est juste" if not ko else f"{ko} chose(s) à revoir"); raise SystemExit(1 if ko else 0)


asyncio.run(main())
