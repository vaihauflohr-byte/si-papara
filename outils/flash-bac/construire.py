# Fabrique les questions « type bac » des flashs à partir des générateurs de entrainements/bac-si.html.
#   python3 outils/flash-bac/construire.py              écrit contenu/flashs-bac.js et assets/figures-bac.css
#   python3 outils/flash-bac/construire.py --verifier   dit seulement si ces deux fichiers sont à jour
# À relancer après toute modification des générateurs de bac-si.html, de contenu/prep-ds.js (un DS ajouté : ses
# générateurs « Les calculs » entrent dans les flashs) ou de outils/flash-bac/convertir.js.
# Le tirage est fait avec une graine fixe : deux lancements donnent les mêmes fichiers.
import asyncio, functools, http.server, json, os, re, socketserver, sys, threading
from playwright.async_api import async_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
DEPOT = os.path.abspath(os.path.join(ICI, "..", ".."))
K = 3   # valeurs différentes par question (le passage suivant d'un flash prend les suivantes)
SORTIE_JS = os.path.join(DEPOT, "contenu", "flashs-bac.js")
SORTIE_CSS = os.path.join(DEPOT, "assets", "figures-bac.css")


def serveur():
    class Muet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(Muet, directory=DEPOT)
    s = socketserver.TCPServer(("127.0.0.1", 0), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


async def tirer(port):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        cx = await b.new_context(service_workers="block")
        await cx.route("**/config.js", lambda r: r.abort()); await cx.route("**/cdn.jsdelivr.net/**", lambda r: r.abort())
        pg = await cx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.goto(f"http://127.0.0.1:{port}/entrainements/bac-si.html"); await pg.wait_for_timeout(1200)
        await pg.evaluate("window.BACSI_TOUT ? BACSI_TOUT() : null")          # les réservoirs de questions sont dans entrainements/bac/*.js
        await pg.evaluate("Promise.all([...document.fonts].map((f) => f.load().catch(() => 0))).then(() => null)")   # assets/etiquettes.js mesure les étiquettes avec les vraies polices
        src = open(os.path.join(ICI, "convertir.js"), encoding="utf-8").read()
        r = await pg.evaluate(src[src.index("\n(K) =>") + 1:], K)   # la fonction, sans le commentaire de tête
        await b.close()
        return r, errs


# ------------------------------------------------------------ la feuille de style des figures
def regles(css):
    """Les règles d'une feuille : (@media ou None, sélecteur, corps). Les @font-face et autres blocs @ sont ignorés."""
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    out, i = [], 0
    while True:
        j = css.find("{", i)
        if j < 0: break
        tete = css[i:j].strip()
        if tete.startswith("@"):
            d, k = 1, j + 1
            while d:
                d += {"{": 1, "}": -1}.get(css[k], 0); k += 1
            if tete.startswith("@media"):
                for sel, corps in re.findall(r"([^{}]+)\{([^{}]*)\}", css[j + 1:k - 1]):
                    out.append((tete, sel.strip(), corps.strip()))
            i = k
        else:
            k = css.find("}", j); out.append((None, tete, css[j + 1:k].strip())); i = k + 1
    return out


def feuille(html_bac, questions):
    css_bac = "\n".join(re.findall(r"<style[^>]*>(.*?)</style>", html_bac, re.S))
    tout = " ".join(v["enonce"] + v["fig"] + v["corrige"] for q in questions for v in q["v"])
    classes = set()
    for c in re.findall(r'class="([^"]+)"', tout): classes.update(c.split())
    classes.update(["m-k", "m-a", "m-c", "m-f", "m-d"])   # les pointes de flèche (marqueurs SVG)
    garde = []
    for media, sel, corps in regles(css_bac):
        if media and "prefers-color-scheme" in media: continue
        morceaux = []
        for s in sel.split(","):
            s = s.strip(); cl = re.findall(r"\.([A-Za-z0-9_-]+)", s)
            if "vec" in cl: continue          # les vecteurs : la flèche du site (assets/style.css) suffit, sinon il y en a deux
            if not cl or not set(cl) <= classes or ":root" in s or re.search(r"(^|[\s>+~])(html|body)\b", s): continue
            morceaux.append(s if re.match(r"^\.m-[kacfd]$", s) else ".fl-bac " + s)
        if morceaux: garde.append((media, ", ".join(morceaux), corps))
    # les variables : celles que la feuille du site (assets/style.css) n'a pas, prises dans bac-si.html (clair, puis sombre)
    site = open(os.path.join(DEPOT, "assets", "style.css"), encoding="utf-8").read()
    utiles = set(re.findall(r"var\((--[a-z0-9-]+)", " ".join(c for _, _, c in garde) + tout))
    manque = sorted(v for v in utiles if not re.search(re.escape(v) + r"\s*:", site))
    def valeurs(bloc):
        return {m.group(1): m.group(2).strip() for m in re.finditer(r"(--[a-z0-9-]+)\s*:\s*([^;]+);", bloc)}
    clair = valeurs((re.search(r":root\s*\{([^}]*)\}", css_bac) or [None, ""])[1])
    sombre = valeurs((re.search(r':root:not\(\[data-theme="light"\]\)\s*\{([^}]*)\}', css_bac) or [None, ""])[1])
    L = ["/* =====================================================================",
         "   Les figures des questions « type bac » des flashs (contenu/flashs-bac.js), comme dans entrainements/bac-si.html.",
         "   FICHIER FABRIQUÉ par outils/flash-bac/construire.py à partir de la feuille de bac-si.html : ne pas le modifier à la main.",
         "   Les règles sont limitées aux figures (.fl-bac) ; les pointes de flèche (.m-*) sont les marqueurs injectés par assets/flash.js.",
         "   ===================================================================== */"]
    if manque:
        L.append(":root { " + " ".join(f"{v}: {clair[v]};" for v in manque if v in clair) + " }")
        L.append('@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { ' + " ".join(f"{v}: {sombre[v]};" for v in manque if v in sombre) + " } }")
    media_ouvert = None
    for media, sel, corps in garde:
        corps = re.sub(r"\s+", " ", corps).strip()
        if media: L.append(f"{media} {{ {sel} {{ {corps} }} }}")
        else: L.append(f"{sel} {{ {corps} }}")
    # en plus, pour les flashs : choix et parties d'une question liée
    L += [".fl-bac-q { margin: 0 0 8px; }", ".fl-bac-q:last-child { margin-bottom: 0; }",
          ".fl-bac-choix { margin: 6px 0 0; padding-left: 1.3em; }", ".fl-bac-choix li { margin: 2px 0; }",
          ".fl-bac .doc-c > svg { max-height: 300px; }", ".fl-bac + .fl-bac { margin-top: 10px; }"]
    return "\n".join(L) + "\n"


def fichier_js(r):
    Q = r["questions"]
    tete = ["/* =====================================================================",
            "   QUESTIONS « TYPE BAC » DES FLASHS — FICHIER FABRIQUÉ par outils/flash-bac/construire.py : ne pas le modifier à la main.",
            "   Chaque question vient d'un générateur de l'étape « Les calculs » d'un DS (contenu/prep-ds.js), tiré dans",
            "   entrainements/bac-si.html avec une graine fixe, en " + str(K) + " jeux de valeurs (v) : le 1er passage d'un flash prend un jeu,",
            "   le passage suivant (« relancer avec d'autres valeurs ») le jeu suivant. Chargé à la demande par assets/flash.js.",
            "   Une entrée : { id (réservoir.niveau.générateur), notion, ds, theme, parties (1 à 3), v: [{ enonce, fig, ia, corrige,",
            "   elements [{ t, p, aide }] }] } ; defs : les pointes de flèche des figures (marqueurs SVG).",
            f"   {len(Q)} questions, {sum(len(q['v']) for q in Q)} jeux de valeurs.",
            "   ===================================================================== */"]
    corps = json.dumps({"defs": r["defs"], "questions": Q}, ensure_ascii=False, separators=(",", ":"))
    return "\n".join(tete) + "\nwindow.SIP = window.SIP || {};\nSIP.FLASH_BAC = " + corps + ";\n"


def main():
    verifier = "--verifier" in sys.argv
    s = serveur()
    try:
        r, errs = asyncio.run(tirer(s.server_address[1]))
    finally:
        s.shutdown()
    if errs: print("erreurs de la page :", errs[:3])
    html_bac = open(os.path.join(DEPOT, "entrainements", "bac-si.html"), encoding="utf-8").read()
    js, css = fichier_js(r), feuille(html_bac, r["questions"])
    if verifier:
        ok = all(os.path.exists(f) and open(f, encoding="utf-8").read() == c for f, c in ((SORTIE_JS, js), (SORTIE_CSS, css)))
        print("à jour" if ok else "PAS À JOUR : relancer python3 outils/flash-bac/construire.py")
        sys.exit(0 if ok else 1)
    open(SORTIE_JS, "w", encoding="utf-8").write(js); open(SORTIE_CSS, "w", encoding="utf-8").write(css)
    Q = r["questions"]
    print(f"{len(Q)} questions type bac ({sum(len(q['v']) for q in Q)} jeux de valeurs) · {len(js) // 1000} ko · feuille {len(css) // 1000} ko")
    for q in Q: print(f"  {q['id']:28s} {','.join(q['ds'])}  {q['parties']} partie(s)  {len(q['v'])} jeu(x)")


if __name__ == "__main__":
    main()
