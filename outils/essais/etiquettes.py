"""Essai : aucune étiquette de figure coupée par un trait, posée sur une autre, ni sortie du cadre (24 décembre 2026).
Tire les questions des séries, des fiches du bac, des entraînements E4 et des DS blancs, dessine chaque figure et relève les textes gênés ; puis ouvre tous les cours et toutes les fiches.

    python3 outils/essais/etiquettes.py                      # tout, 3 tirages par question (≈ 7 min)
    python3 outils/essais/etiquettes.py bac 8                # une partie : 2SI 1SI TSI BTS1-STI BTS2-STI BTS2-ADM bac e4 projets ds cours ; ici 8 tirages
    python3 outils/essais/etiquettes.py e4,TSI 4 /tmp/vues   # avec une image par cas dans ce dossier

Rend 0 si tout va bien. admis() : les signes qui touchent un trait exprès (le « × » d'un disjoncteur, les points d'une adresse IP, les « … » d'un axe interrompu).
Dans la page du bac, les figures passent d'abord par assets/etiquettes.js, qui dégage les étiquettes : l'essai voit donc ce que voit l'élève."""
import asyncio, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import commun
from playwright.async_api import async_playwright

PARTIES = ["2SI", "1SI", "TSI", "BTS1-STI", "BTS2-STI", "BTS2-ADM", "bac", "e4", "projets", "ds", "cours"]
ADMIS = re.compile(r"^[×.…·]$|^\?$")
AIGUILLE = re.compile(r"^meca-fluides niveau 1 groupe 1 ")          # un manomètre : l'aiguille passe devant les nombres du cadran, comme sur un vrai
EXPRES = {"innov-conception": r"\d+", "phy-ondes": "164 dB",                                   # barrés exprès : la solution éliminée, le mauvais résultat
          "phy-electricite": "[+−]", "ener-convertisseur": "i ?H", "meca-cinematique": "O", "info-transmission": "start|bande de base.*"}      # charges sur le fil ; animations où une pièce ou un curseur passe devant une lettre
admis = lambda o: bool(ADMIS.match(o["t"]) or (AIGUILLE.match(o["c"]) and o["t"].isdigit()) or re.fullmatch(EXPRES.get(o["c"].split("/")[-1], "(?!)"), o["t"]))
JS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "etiquettes.js"), encoding="utf-8").read()
# chaque dessin différent d'une question, N au plus par emplacement
RECOLTE = """ const L = [], cle = {};
  const ajoute = (id, h) => { if (typeof h !== 'string' || !/<svg/.test(h)) return; const x = document.createElement('div'); x.innerHTML = h; x.querySelectorAll('svg').forEach((s, k) => { if (s.parentElement.closest('svg')) return; const o = s.outerHTML, c = id + (k ? ' dessin ' + (k + 1) : ''), m = (cle[c] = cle[c] || new Set()); if (o.length < 260 || m.size >= N || m.has(o)) return; m.add(o); L.push([c, o]); }); };
  const tout = (id, q) => { if (typeof q === 'string') return ajoute(id, q); for (const [k, v] of Object.entries(q || {})) { if (typeof v === 'string') ajoute(id + ' ' + k, v); else if (Array.isArray(v)) v.forEach((x, i) => { if (typeof x === 'string') ajoute(id + ' ' + k + (i + 1), x); else for (const [k2, y] of Object.entries(x && typeof x === 'object' ? x : {})) ajoute(id + ' ' + k + (i + 1) + ' ' + k2, y); }); } }; """
SERIES = "async ([N, niv]) => { await SIP.charger(SIP.charger.serie(niv));" + RECOLTE + " for (const m of SIP.modulesDu(niv)) for (const [i, T] of (m.questions || []).entries()) for (let k = 0; k < (T.gen ? N : 1); k++) tout(m.id + ' q' + (i + 1), SIP.instancier(T)); return L; }"
BAC = "async ([N]) => { await BACSI_TOUT();" + RECOLTE + " for (const key of Object.keys(POOLS)) for (const l of [1, 2, 3]) for (let i = 0; i < POOLS[key][l].length; i++) for (let k = 0; k < N; k++) genGroup(key, l, i).forEach((q, j) => tout(key + ' niveau ' + l + ' groupe ' + (i + 1) + ' q' + (j + 1), q)); return L; }"
E4 = "([N]) => {" + RECOLTE + """ const B = E4.BANQUE; for (const n of Object.keys(B)) for (const l of [1, 2, 3]) (B[n].gens[l] || []).forEach((gen, i) => { for (let k = 0; k < N; k++) { let r = null; try { r = gen(); } catch (e) { } [].concat(r || []).forEach((q, j) => tout(n + ' niveau ' + l + ' gen ' + (i + 1) + ' q' + (j + 1), q)); } });
  for (const d of E4.DEVOIRS) for (let k = 0; k < N; k++) E4.tirerDevoir(d.id).forEach((q, j) => tout('devoir ' + d.id + ' q' + (j + 1), q)); for (const m of E4.MORCEAUX) for (let k = 0; k < N; k++) E4.tirerMorceau(m.id).forEach((q, j) => tout('morceau ' + m.id + ' q' + (j + 1), q)); return L; }"""
PROJETS = "() => [...Object.entries(SIP_PROJETS.etudes).map(([k, e]) => [k, e.figure.svg]), ...SIP_PROJETS.cas.map((c) => [c.id, c.figure.svg])]"          # projets BTS 2 : les études de l'étape 2, les plans de visite
TRI = """async ([L, corps]) => { const h = document.createElement('div'); h.id = 'essai-fig'; h.className = corps ? '' : 'q-enonce'; h.style.cssText = 'position:absolute;left:0;top:0;width:520px;background:var(--paper,#fff);color:var(--ink,#15202b);z-index:99999'; document.body.append(h);
  const st = document.createElement('style'); st.textContent = '*{animation:none!important;transition:none!important} #essai-fig svg{max-width:500px!important;height:auto;display:block}'; document.head.append(st); await document.fonts.ready;
  const O = [], vu = {}; for (const [c, o] of L) { h.innerHTML = o; for (const r of TRAVERSE(h)) { const k = c + '|' + r.t.replace(/[\\d.,−-]+/g, '#') + '|' + r.quoi.slice(0, 16); if (vu[k]) vu[k].n++; else O.push(vu[k] = { c, t: r.t, quoi: r.quoi, b: r.b, o, n: 1 }); } } h.innerHTML = ''; return O; }"""


async def main():
    P = sys.argv[1].split(",") if len(sys.argv) > 1 else PARTIES
    N = int(sys.argv[2]) if len(sys.argv) > 2 else 3
    vues = sys.argv[3] if len(sys.argv) > 3 else None
    if vues: os.makedirs(vues, exist_ok=True)
    commun.servir(); mal = 0
    async with async_playwright() as pw:
        nav = await pw.chromium.launch()
        for p in P:
            g = await commun.page(nav, L=1000, H=800, niveau={"bac": "TSI", "e4": "BTS2-STI", "projets": "BTS2-STI", "ds": "", "cours": ""}.get(p, p)); await g.context.add_init_script(JS); cas = []
            if p == "ds":
                await g.context.add_init_script("try { sessionStorage.setItem('sip_prof', '1'); } catch (e) { }"); total = 0; vus = {}
                for d in range(1, 15):
                    for num in [4821, 1234, 7777, 2026, 9001, 3141, 5926, 5358][:N]:
                        for suite in ("", "/corrige"):
                            await g.goto("about:blank"); await g.goto(commun.URL + f"entrainements/ds-blanc.html#ds{d:02d}/papier/{num}{suite}"); await g.wait_for_timeout(900)
                            R = await g.evaluate("() => { const m = document.querySelector('main') || document.body; return [m.querySelectorAll('svg').length, TRAVERSE(m)]; }"); total += R[0]
                            for o in R[1]:
                                c = f"ds{d:02d}{suite}", o["i"], re.sub(r"\d", "", o["t"])
                                if c in vus: vus[c]["n"] += 1; continue
                                vus[c] = {"c": f"ds{d:02d}{suite} n° {num} figure {o['i'] + 1}", "t": o["t"], "quoi": o["quoi"], "n": 1}; cas.append(vus[c])
                                if vues and not admis(o): await g.screenshot(path=f"{vues}/ds-{len(cas):03d}.png", full_page=True, clip={"x": max(0, o["b"][0] - 160), "y": max(0, o["b"][1] - 90), "width": 420, "height": 220})
            elif p == "cours":
                total = 0
                for niv in ("TSI", "2SI", "BTS1-STI", "BTS2-STI"):
                    h = await commun.page(nav, L=1100, H=900, niveau=niv); await h.context.add_init_script(JS); await h.goto(commun.URL + "index.html"); await h.wait_for_timeout(1500)
                    pages = await h.evaluate("(niv) => (niv === 'TSI' ? [...Object.keys(SIP.INDEX_BAC.cours).map((k) => '#/cours/' + k), ...Object.keys(SIP.INDEX_BAC.fiches).map((k) => '#/fiche/' + k)] : SIP.modulesDu(niv).map((m) => '#/cours/' + m.id))", niv)
                    for r in pages:
                        await h.evaluate("(r) => { location.hash = r; }", r); await h.wait_for_timeout(450)
                        if not (await h.evaluate("(r) => location.hash === r", r)): continue                                       # une série sans cours : retour au tableau de bord
                        R = await h.evaluate("() => { document.querySelectorAll('details').forEach((d) => { d.open = true; }); const m = document.querySelector('main') || document.body; return [m.querySelectorAll('svg').length, TRAVERSE(m).map((o) => ({ ...o, y: scrollY }))]; }"); total += R[0]; vus = set()
                        for o in R[1]:
                            if o["t"] in vus: continue
                            vus.add(o["t"]); cas.append({"c": r, "t": o["t"], "quoi": o["quoi"], "n": 1}); b = o["b"]
                            if vues and not admis(cas[-1]): await h.screenshot(path=f"{vues}/cours-{len(cas):03d}.png", full_page=True, clip={"x": max(0, b[0] - 150), "y": max(0, b[1] + o["y"] - 80), "width": 380, "height": 180})
                    g.err += h.err; await h.context.close()
            else:
                await g.goto(commun.URL + {"bac": "entrainements/bac-si.html", "e4": "entrainements/bts-e4.html", "projets": "entrainements/bts-projets.html"}.get(p, "index.html")); await g.wait_for_timeout(1800)
                L = await g.evaluate({"bac": BAC, "e4": E4, "projets": PROJETS}.get(p, SERIES), [N, p]); total = len(L); cas = await g.evaluate(TRI, [L, p == "e4"])
                for k, o in enumerate(cas):
                    if vues and not admis(o):
                        await g.evaluate("(o) => { document.getElementById('essai-fig').innerHTML = o; }", o["o"]); await g.locator("#essai-fig svg").first.screenshot(path=f"{vues}/{p}-{k + 1:03d}.png")
            vrais = [o for o in cas if not admis(o)]; mal += len(vrais)
            print(f"{p} : {total} dessins, {len(vrais)} étiquette(s) gênée(s)" + (f" ({len(cas) - len(vrais)} signes admis)" if len(cas) > len(vrais) else ""), flush=True)
            for o in vrais: print(f"   {o['c']} : « {o['t']} » {o['quoi']}" + (f" ×{o['n']}" if o["n"] > 1 else ""), flush=True)
            if g.err: print("   erreurs :", g.err[:3]); mal += 1
            await g.context.close()
        await nav.close()
    sys.exit(1 if mal else 0)

asyncio.run(main())
