#!/usr/bin/env python3
"""Contrôle des dessins de Schéma simu, dans un vrai navigateur (le site est servi par le script).

    python3 outils/essais/schemas-dessins.py                    tout
    python3 outils/essais/schemas-dessins.py feuilles [id…]     les étiquettes de chaque exemple, défi, dépannage et lecture
    python3 outils/essais/schemas-dessins.py grafcet [n] [graine]   n GRAFCET au hasard : rien ne se touche, et chaque transition se relit
    python3 outils/essais/schemas-dessins.py machines [id…]     les machines en grand, leurs alertes et leurs défauts forcés un par un
"""
import asyncio, os, re, sys
from playwright.async_api import async_playwright
import commun

ICI = os.path.dirname(os.path.abspath(__file__))
PAGE = commun.URL + "entrainements/schemas.html"
# l'état de la machine à forcer (les champs que lisent les dessins de machine.js)
ETATS = {
 "frein": [{"glisse": True}, {"contreFrein": True, "frein": "serre"}, {"porte": 0, "pos": 0.5}, {"pos": 1}, {"danger": True}],
 "mc-labo": [{"porteOuverte": 2, "pos": 1}, {"machOuverte": True}, {"surcourse": 1, "pos": 1.03}, {"porteOuverte": 1, "pos": 0}],
 "api-grafcet": [{"pos": 1, "butee": 1}, {"pos": 0.5, "vit": 0.1}],
 "cuve": [{"niv": 1, "deborde": True, "pompe": 1}, {"niv": 0, "vide": True}, {"niv": 0.1, "conso": 1}],
 "tapis": [{"vues": 12, "bac": 12, "vit": 0.1, "cc": True}, {"vues": 1, "bac": 1}],
 "tri": [{"vues": 18, "bac1": 12, "bac2": 11, "cote": 3, "r": 1, "vit": 0.1, "ev": True, "cs": True}, {"coince": True, "r": 0.5}],
 "station": [{"niv": 1, "deborde": True, "pompes": [1, 1, 1]}, {"niv": 0, "vide": True}, {"niv": 0.05, "pompes": [1, 0, 1]}],
 "spbe": [{"bassin": 1, "res": 1, "deborde": True}, {"pompes": [1, 1, 1], "aSec": [1, 1, 0], "puits": 0}, {"envers": True, "pompes": [1, 0, 0], "puits": 1}, {"v1": 1, "v2": 1, "v3": 1, "res": 0.5, "bassin": 0.5}],
 "3sa": [{"sansAir": True, "chauffe": 1, "public": 200, "souffle": False}, {"public": 100, "vitesse": "gv", "souffle": True, "chauffe": 0.6, "lampes": 4, "lux": 420, "temp": 27.5, "ext": -3.5}, {"apiActif": True, "mode": 1, "message": 2, "tLue": 21.4, "consigne": 24}],
 "harmotris": [{"temp": 78, "porte": 1}, {"temp": 62}],
 "surpresseur": [{"pres": 6, "vit": 1, "conso": 1}, {"envers": True}, {"pres": 3.4, "vit": 0.6, "conso": 0}],
 "four": [{"temp": 300, "tmax": 300, "chauffe": True}, {"temp": 180, "porte": True, "chauffe": True}, {"temp": 90}],
 "silo": [{"tours": 123, "tourne": True, "r": 1, "remorque": True, "charge": 1640}, {"sol": True, "tourne": True, "r": 1, "tours": 57}, {"force": True, "tourne": True, "niv": 1}],
 "injection": [{"bidon": 0, "sec": True, "coups": 1234, "vol": 123.456, "dosage": 118.4, "cible": 120, "debit": 25}, {"debit": 0, "bidon": 100}],
 "chaudiere": [{"asec": True, "niv": 0.05, "flamme": True}, {"noye": True, "niv": 1}, {"soupape": True, "pres": 10.4, "flamme": True, "temp": 184}, {"brDefaut": True, "purge": True, "conso": 1}, {"prevent": True, "pompe": True}],
 "barriere": [{"pos": 1}, {"pos": 0.5}],
}
# garde le dernier état donné à la vue des machines, et la pièce qui la porte
ESPION = "(() => { let M; Object.defineProperty(window, 'SchemasMachine', { configurable: true, get: () => M, set: (v) => { const maj = v.maj, dem = v.demarrer; M = Object.assign({}, v, { maj: (E) => { if (!window.__gel) window.__E = E; maj(E); }, demarrer: (s, E, api) => { const po = s.pieces.find((q) => /^(chariot|cuve|tapis|tri|barriere|montecharge|station|four|surpresseur|chaudiere|injection|silo|spbe|salle|harmotris)$/.test(q.type)); window.__pid = po && po.id; window.__E = E; return dem(s, E, api); } }); } }); })()"


async def ouvre(g, lien, attente=900):
    await g.goto(commun.URL + "robots.txt"); await g.goto(PAGE + lien); await g.wait_for_timeout(attente); await g.add_script_tag(url=commun.URL + "outils/essais/schemas-dessins.js")


async def feuilles(nav, seuls):
    g = await commun.page(nav, L=1700, H=1100, dpr=2); await ouvre(g, "")
    ids = await g.evaluate("(() => { const X = window.SchemasExemples; return [...X.EXEMPLES.map((e) => ['exemple', e.id]), ...X.DEFIS.map((e) => ['defi', e.id]), ...X.DEPANNAGES.map((e) => ['depannage', e.id]), ...X.LECTURES.map((e) => ['lecture', e.id])]; })()"); ko = 0
    for t, i in ids:
        if seuls and i not in seuls: continue
        await ouvre(g, f"#{t}={i}", 260); T = await g.evaluate("CONTROLES.textes({ marge: 0 })"); C = await g.evaluate("CONTROLES.colles(1)")
        L = [f"« {x['texte']} » sur {x['avec']} ({x['prof']})" for x in T["R"] if (x["prof"] >= 0 and not re.search(r"led|tuyau|tore|^rect\.$", x["avec"]) if "lg" in x else x["prof"] > 0.6)] + C          # le texte d'une DEL, d'un débitmètre ou d'un tore est écrit dessus exprès
        if L: ko += len(L); print(f"  {t} {i} :", " ; ".join(L[:6]))
    print(f"feuilles : {len(ids) if not seuls else len(seuls)} dessins, {ko} étiquette(s) à revoir", g.err or ""); return ko + len(g.err)


async def grafcet(nav, n, graine):
    g = await commun.page(nav, L=1600, H=1000); await ouvre(g, "")
    r = await g.evaluate("([graine, n]) => CONTROLES.grafcet([graine, n])", [graine, n]); F = r["fautes"]
    for f in F[:12]: print("  GRAFCET n°", f["i"], f["sorte"], ":", f["t"])
    print(f"grafcet : {r['n']} dessins, {r['textes']} textes, {len(F)} faute(s), {r.get('croix', 0)} croisement(s)", g.err or ""); return len(F) + len(g.err)


async def machines(nav, seules):
    g = await commun.page(nav, L=1500, H=1000); await g.add_init_script(ESPION); ko = n = 0
    for i, etats in ETATS.items():
        if seules and i not in seules: continue
        await ouvre(g, "#exemple=" + i, 700); await g.click("#sc-simuler"); await g.wait_for_timeout(600)
        if not await g.evaluate("() => { const s = document.querySelector('#ma-svg'); if (!s) return false; window.requestAnimationFrame = () => 0; const v = s.viewBox.baseVal; s.style.cssText = `position:fixed;left:0;top:0;width:640px;height:${Math.round(640 * v.height / v.width)}px;max-height:none;z-index:99999;background:#fff`; document.body.append(s); return true; }"): print("  pas de machine en grand :", i); ko += 1; continue
        for e in etats:
            n += 1; L = await g.evaluate("([i, e]) => CONTROLES.machine([i, e])", [i, e])
            if L: ko += len(L); print(f"  {i} {e} :", L)
    print(f"machines : {n} états, {ko} défaut(s)", g.err or ""); return ko + len(g.err)


async def main():
    A = sys.argv[1:]; quoi = A[0] if A else "tout"; N = [int(x) for x in A[1:] if x.isdigit()]; ids = [x for x in A[1:] if not x.isdigit()]; ko = 0
    commun.servir()
    async with async_playwright() as pw:
        nav = await pw.chromium.launch()
        if quoi in ("tout", "feuilles"): ko += await feuilles(nav, ids)
        if quoi in ("tout", "grafcet"): ko += await grafcet(nav, N[0] if N else 600, N[1] if len(N) > 1 else 1)
        if quoi in ("tout", "machines"): ko += await machines(nav, ids)
        await nav.close()
    print("tout est juste" if not ko else f"{ko} problème(s)"); raise SystemExit(1 if ko else 0)


asyncio.run(main())
