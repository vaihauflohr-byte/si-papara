#!/usr/bin/env python3
"""Un « singe » : il clique, tape et glisse au hasard, comme un élève pressé, et note les erreurs JavaScript avec les gestes qui les ont précédées.

    python3 outils/essais/singe.py entrainements/tracer.html TSI                 une page, avec un élève de cette classe
    python3 outils/essais/singe.py "entrainements/schemas.html#exemple=spbe" BTS1-STI 7 800 telephone      graine 7, 800 gestes, au téléphone
    python3 outils/essais/singe.py programme exemple=tri-surveille 3 900         seulement dans la fenêtre du programme de l'automate

Dans la fenêtre du programme, il contrôle aussi, tous les cinq gestes, que le programme reste valable et que rien ne s'affiche en NaN ou undefined.
Il ne clique ni sur les fichiers, ni sur l'impression, ni sur l'envoi. Même graine : mêmes gestes.
"""
import asyncio, random, sys
from playwright.async_api import async_playwright
import commun

TEXTES = ["12", "0", "-3", "2,5", "1.5", "1e9", "", "abc", "3 600", "0,001", "'\"<b>", "x = 2", "S1", "KM1"]
PROGRAMME = ["S1", "S2", "KM1", "YV1", "%I0.0", "%I0.9", "%Q0.1", "%M0", "%M99", "%TM0", "%C0", "%C0.V", "%QW0", "%S6", "X1", "/S1", "S1 . S2", "S1 + S2", "S1 · /S2 + KM1", "t/X1/2s", "2s/X1", "↑S1", "↓X2", "1", "0", "0, 2", "1 2 3", "-5", "100",
             "1e9", "", "abc", "C0.V >= 5", "(S1 + S2) . /B1", "((S1", "S1 +", "été", "2,5", "3s", "KM1 := S1 AND NOT S2;", "IF S1 THEN\n  KM1 := 1;\nELSE\n  KM1 := 0;\nEND_IF;", "TON(%TM0, S1, T#3S);\nKM1 := %TM0;", "CTU(%C0, S1, S2, 5);", "KM1 = 1", ":= ;", "(* x"]
TOUCHES = ["Escape", "Enter", "Delete", "Control+Z", "Control+Y", "ArrowLeft", "ArrowDown", "ArrowRight", "ArrowUp", "Tab", "Space", "Backspace", "r", "f", "v"]
JS = r"""(racine) => {
  const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 3 || r.height < 3) return null; const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return null; const t = document.elementFromPoint(x, y); return t && (t === e || e.contains(t) || t.contains(e)) ? [x, y] : null; };
  const D = racine ? document.querySelector(racine) : [...document.querySelectorAll('dialog[open]')].pop() || document; if (!D || (racine && !D.open)) return null; const L = [];
  for (const e of D.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea, summary, [role=button], [role=tab], a[href^="#"], [data-cell], [data-lien], [data-fp], [data-ge], [data-gt]')) { const p = vis(e); if (!p) continue;
    const n = ((e.id || '') + ' ' + (e.textContent || e.value || '').trim().slice(0, 24) + ' ' + JSON.stringify(e.dataset).slice(0, 40)).trim(); if (/imprimer|charger|exporter|enregistrer|importer|image|dossier|pdf|partager|envoyer|connexion|mon espace|fichier/i.test(n) || e.type === 'file') continue; L.push([p[0], p[1], e.tagName.toUpperCase() + (typeof e.type === 'string' ? ':' + e.type : ''), n]); }
  const Z = racine || D !== document ? [] : [...document.querySelectorAll('svg, canvas')].map((s) => { const r = s.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }).filter((r) => r[2] > 180 && r[3] > 120 && r[1] < innerHeight - 60 && r[1] + r[3] > 60);
  return { L, Z, nan: (document.body.innerText.match(/.{0,40}(NaN|undefined|\[object Object\]|Infinity).{0,30}/) || [''])[0] }; }"""
VALABLE = r"""() => { const SA = window.SchemasAutomate, pc = window.SchemasAtelier.schema().pieces.find((p) => p.prog); if (!pc) return []; const K = [], tri = (o) => JSON.stringify(o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : typeof v === 'string' ? v.replace(/[<>]/g, '') : v));
  if (tri(pc.prog) !== tri(SA.validerProg(pc.prog))) K.push('programme non valable'); try { SA.analyser(pc.prog); } catch (e) { K.push('analyser : ' + e.message); } return K; }"""


async def main():
    A = [x for x in sys.argv[1:] if not x.isdigit() and x != "telephone"]; N = [int(x) for x in sys.argv[1:] if x.isdigit()]; mob = "telephone" in sys.argv
    graine, n = N[0] if N else 1, N[1] if len(N) > 1 else 500; R = random.Random(graine); prog = A[0] == "programme"
    url = commun.URL + (f"entrainements/schemas.html#{A[1] if len(A) > 1 else 'exemple=api-ladder'}" if prog else A[0]); L, H = (390, 780) if mob else (1366, 800); commun.servir()
    async with async_playwright() as pw:
        nav = await pw.chromium.launch(); g = await commun.page(nav, L=L, H=H, mobile=mob, niveau="BTS1-STI" if prog else A[1] if len(A) > 1 else "TSI"); J, vus = [], set(); g.on("dialog", lambda d: asyncio.ensure_future(d.accept() if d.type == "beforeunload" else d.dismiss()))
        async def ouvre():
            for _ in range(3):
                try: await g.goto(commun.URL + "robots.txt", timeout=8000); rep = await g.goto(url, timeout=12000)
                except Exception: await g.wait_for_timeout(400); continue
                if rep and rep.status >= 400: raise SystemExit(f"page introuvable : {A[0]}")          # sinon il cliquerait dans le vide, sans une erreur
                break
            await g.wait_for_timeout(900)
        async def fenetre():          # rouvrir la fenêtre du programme : un double-clic sur l'automate
            v = await g.evaluate("() => { const A = window.SchemasAtelier, pc = A.schema().pieces.find((p) => p.prog); return pc ? A.versEcran(pc.x, pc.y) : null; }")
            if v: await g.mouse.dblclick(*v); await g.wait_for_timeout(250)
            else: await ouvre()
        async def toucher(x, y): await (g.touchscreen.tap(x, y) if mob else g.mouse.click(x, y))
        await ouvre()
        for k in range(1, n + 1):
            K = []
            try:
                if url.split("#")[0].split("?")[0] not in g.url: await ouvre()
                E = await g.evaluate(JS, "#d-prog" if prog else None)
                if E is None: await fenetre(); continue
                t = R.random()
                if E["Z"] and t < 0.4:
                    x, y, w, h = R.choice(E["Z"]); p = [(min(L - 2, max(1, x + R.random() * w)), min(H - 2, max(1, y + R.random() * h))) for _ in range(2)]; m = R.random()
                    if m < 0.5: J.append("clic sur le dessin"); await toucher(*p[0])
                    elif m < 0.92: J.append("glisser"); await g.mouse.move(*p[0]); await g.mouse.down(); await g.mouse.move(*p[1], steps=5); await g.mouse.up()
                    else: J.append("molette"); await g.mouse.move(*p[0]); await g.mouse.wheel(0, R.choice([-300, 300]))
                elif t < 0.48: c = R.choice(TOUCHES); J.append("touche " + c); await g.keyboard.press(c)
                elif t < 0.56: J.append("défiler"); await g.evaluate("([d, s]) => { const z = s && document.querySelector(s); if (z) z.scrollTop += d; else scrollBy(0, d); }", [R.choice([-500, 400, 900]), "#d-prog-c" if prog else ""])
                elif E["L"]:
                    x, y, tag, nom = R.choice(E["L"]); J.append(f"{tag} « {nom} »"); await toucher(x, y)
                    if tag.startswith(("INPUT:text", "INPUT:number", "TEXTAREA")): m = R.choice(PROGRAMME if prog else TEXTES); J.append("écrire " + repr(m)); await g.keyboard.press("Control+A"); await g.keyboard.insert_text(m); await g.keyboard.press("Tab" if tag.startswith("TEXTAREA") else R.choice(["Enter", "Tab"]))
                    elif tag.startswith("SELECT"): await g.keyboard.press(R.choice(["ArrowDown", "ArrowUp"])); await g.keyboard.press("Enter")
                await g.wait_for_timeout(R.choice([5, 20, 60]))
                if prog and k % 5 == 0: K = await g.evaluate(VALABLE)
                if E.get("nan"): K.append("texte affiché : " + E["nan"])
            except Exception as x: J.append("!! " + str(x)[:80].replace("\n", " "))
            for e in g.err + K:
                if e[:80] not in vus: vus.add(e[:80]); print(f"ERREUR (geste {k}) {e[:300]}\n    " + " → ".join(J[-8:]), flush=True)
            g.err.clear()
        print(f"{' '.join(A)}, graine {graine} : {n} gestes, {len(vus)} erreur(s)"); await nav.close(); raise SystemExit(1 if vus else 0)


if __name__ == "__main__":
    if len(sys.argv) < 2: print(__doc__)
    else: asyncio.run(main())
