#!/usr/bin/env python3
"""La mémoire de l'élève : ouvrir une page, même par un lien, ne doit jamais effacer ce qu'il y avait gardé.

    python3 outils/essais/memoire.py                      toutes les pages, classe par classe (une dizaine de minutes)
    python3 outils/essais/memoire.py BTS1-STI 5 80        une classe, graine 5, 80 gestes par page

Un « singe » remplit d'abord toutes les pages d'une classe, dans le même navigateur. Puis chaque page est rouverte, sans rien toucher : si un
rangement du navigateur a disparu ou s'est vidé, la page et le rangement sont donnés. À lire ensuite : certains se vident à bon droit (un envoi qui attendait).
"""
import asyncio, json, random, sys
from playwright.async_api import async_playwright
import barres, commun, singe

LIENS = {"entrainements/schemas.html": ["#exemple=api-ladder", "#defi=d1-lampe", "#depannage=p1-marche-arret", "#lecture=l1-marche-arret", "#service=ms1-pompe", "#courbes", "#icc", "#solaire", "#cables", "#depannages"],
         "entrainements/multiphysique.html": ["#modele=robot", "#mission=robot", "#missions"], "entrainements/usine.html": ["#missions", "#mission=tri3", "#mission=fus2", "#mission=rem2", "#pannes", "#pannes=fus", "#pannes=rem", "#construire"]}
LIRE = "() => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; }"


def poids(v):          # ce qu'un rangement contient : le nombre de valeurs utiles
    try: x = json.loads(v)
    except Exception: return len(v or "") / 8
    def n(o): return sum(map(n, o.values())) if isinstance(o, dict) else sum(map(n, o)) if isinstance(o, list) else 0 if o in (None, "", 0, False) else 1
    return n(x)


async def main():
    A = [x for x in sys.argv[1:] if not x.isdigit()]; N = [int(x) for x in sys.argv[1:] if x.isdigit()]; graine = N[0] if N else 1; n = N[1] if len(N) > 1 else 90; ko = 0; commun.servir()
    P = {}
    for u, c in barres.PAGES:
        if c and "schemas.html#" not in u and "usine.html#" not in u: P.setdefault(c, []).append(u)
    async with async_playwright() as pw:
        nav = await pw.chromium.launch()
        for classe in (A or list(P)):
            g = await commun.page(nav, niveau=classe); g.on("dialog", lambda d: asyncio.ensure_future(d.accept() if d.type == "beforeunload" else d.dismiss())); R = random.Random(graine); U = P[classe] + (["entrainements/schemas.html"] if classe.startswith("BTS") and "entrainements/schemas.html" not in P[classe] else [])
            async def ouvre(u, t=1300):
                for _ in range(4):
                    try: await g.goto(commun.URL + "robots.txt", timeout=9000); await g.goto(commun.URL + u, timeout=12000); break
                    except Exception: await g.wait_for_timeout(400)
                await g.wait_for_timeout(t)
            for u in U:          # le singe remplit
                await ouvre(u)
                for _ in range(n):
                    try:
                        if u.split("#")[0] not in g.url: await ouvre(u, 700)
                        E = await g.evaluate(singe.JS, None)
                        if not E or not E["L"]: await ouvre(u, 700); continue
                        if E["Z"] and R.random() < 0.35:
                            x, y, w, h = R.choice(E["Z"]); p = [(min(1364, max(1, x + R.random() * w)), min(766, max(1, y + R.random() * h))) for _ in range(2)]
                            await g.mouse.move(*p[0]); await g.mouse.down(); await g.mouse.move(*p[1], steps=4); await g.mouse.up(); continue
                        x, y, tag, nom = R.choice(E["L"]); await g.mouse.click(x, y)
                        if tag.startswith(("INPUT:text", "INPUT:number", "TEXTAREA")): await g.keyboard.press("Control+A"); await g.keyboard.insert_text(R.choice(["12", "3,5", "KM1", "un texte d'élève", "0"])); await g.keyboard.press("Tab")
                    except Exception: pass
                await g.wait_for_timeout(900); print("  rempli :", u, flush=True)
            await ouvre("robots.txt", 200); S = await g.evaluate(LIRE); print(f"{classe} : {len(S)} rangements, {sum(map(len, S.values())) // 1000} ko", flush=True)
            for u in U + [u + h for u in U for h in LIENS.get(u, [])] + U:          # puis chaque page est rouverte, sans rien toucher
                try: await ouvre(u, 1500)
                except Exception as e: print("  ", u, str(e)[:80]); continue
                T = await g.evaluate(LIRE)
                for k, v in S.items():          # sauf la session, et la base du mode démonstration (l'écran « en direct » y change)
                    a, b = poids(v), poids(T[k]) if k in T else -1
                    if b < a and not k.startswith(("sip_session", "sip_demo_db")): ko += 1; print(f"  {u} : « {k} » {a:g} → {'effacé' if b < 0 else f'{b:g}'}   {v[:90]!r} → {(T.get(k) or '')[:90]!r}", flush=True)
                S = T
            await g.context.close()
        await nav.close()
    print(f"{ko} rangement(s) à regarder"); raise SystemExit(1 if ko else 0)


asyncio.run(main())
