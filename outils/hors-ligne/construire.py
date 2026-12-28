#!/usr/bin/env python3
"""SI Papara — fabrique le dossier « ateliers hors ligne » : l'atelier 3D, l'atelier schémas, l'usine 3D et le modèle multiphysique, utilisables
sur un ordinateur sans internet, en ouvrant OUVRIR-ICI.html (double-clic, adresse file://), sans rien installer.

    python3 outils/hors-ligne/construire.py            → telechargements/si-papara-ateliers-hors-ligne.zip
    python3 outils/hors-ligne/construire.py --verifier → dit si le zip est à jour (code 1 sinon)
    python3 outils/hors-ligne/construire.py --dossier D → écrit aussi le dossier décompressé dans D (pour l'essayer)

Ce que le dossier a de plus que le site, parce qu'un navigateur refuse sur file:// les modules, les .wasm et fetch :
  - entrainements/2si-planeur/manifold/manifold-local.js : la bibliothèque 3D en script ordinaire, son .wasm dedans ;
  - assets/logo-papara.js : le logo en texte, pour le cartouche des schémas ;
  - assets/hors-ligne.js : la pastille « Hors ligne · accueil » ;
  - OUVRIR-ICI.html (et sa copie index.html, où mènent les liens « Tableau de bord » des ateliers).
Ce qu'il n'a pas : config.js, backend.js, appli.js (pas de compte, pas d'envoi au professeur, pas de service worker).
Le zip est toujours le même pour les mêmes fichiers (ordre et dates fixés) : à refaire quand un atelier change.
"""
import base64, hashlib, io, json, os, re, sys, zipfile

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.normpath(os.path.join(ICI, "..", ".."))
ZIP = os.path.join(RACINE, "telechargements", "si-papara-ateliers-hors-ligne.zip")
DOSSIER = "SI-Papara-hors-ligne"


def lire(chemin, binaire=False):
    with open(os.path.join(RACINE, chemin), "rb" if binaire else "r", **({} if binaire else {"encoding": "utf-8"})) as f:
        return f.read()


def sources():
    """Les fichiers du site copiés tels quels (chemins relatifs à la racine)."""
    L = ["assets/style.css", "assets/theme.css", "assets/theme.js", "assets/typo.js", "assets/menu.js", "assets/logo-papara.svg", "entrainements/schemas.html", "entrainements/2si-planeur.html", "entrainements/multiphysique.html", "entrainements/usine.html", "entrainements/banc/outils.js",
         "entrainements/2si-planeur/manifold/LICENSE"]
    for d, ext in (("assets/fonts", (".woff2",)), ("entrainements/schemas", (".js",)), ("entrainements/multi", (".js", ".css")), ("entrainements/usine", (".js", ".css")), ("entrainements/2si-planeur", (".js", ".stl", ".png")),
                   ("entrainements/2si-planeur/img", (".webp", ".png", ".jpg", ".svg"))):
        for n in sorted(os.listdir(os.path.join(RACINE, d))):
            if n.endswith(ext) and os.path.isfile(os.path.join(RACINE, d, n)):
                L.append(d + "/" + n)
    return L


def manifold_local():
    js = lire("entrainements/2si-planeur/manifold/manifold.js").rstrip()
    assert js.endswith("export default Module;"), "manifold.js : fin inattendue"
    js = js[: -len("export default Module;")].replace("import.meta.url", "_ICI_")
    assert "import.meta" not in js and "export " not in js[-200:]
    b64 = base64.b64encode(lire("entrainements/2si-planeur/manifold/manifold.wasm", True)).decode()
    return ("/* Manifold 3.5.5 (licence Apache 2.0, voir LICENSE) en script ordinaire, son .wasm inclus. Fabriqué par outils/hors-ligne/construire.py :\n"
            "   ne pas modifier à la main. Sert quand l'atelier 3D est ouvert depuis un dossier de l'ordinateur (file://). */\n"
            "(function () {\nvar _ICI_ = (document.currentScript && document.currentScript.src) || location.href;\n" + js +
            "\nvar B64 = \"" + b64 + "\";\n"
            "window.ManifoldLocal = function () { var b = atob(B64), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return Module({ wasmBinary: u }); };\n})();\n")


def page(chemin, scripts):
    """La page d'un atelier, sans ce qui demande le site, avec les scripts du dossier."""
    h = lire(chemin)
    for motif in (r'[ \t]*<script src="\.\./config\.js"[^>]*></script>\n', r'[ \t]*<script src="\.\./assets/backend\.js"[^>]*></script>\n', r'[ \t]*<script src="\.\./assets/appli\.js"[^>]*></script>\n'):
        h = re.sub(motif, "", h)
    assert "../config.js" not in h and "backend.js" not in h and "appli.js\"" not in h, chemin
    balises = "".join('<script src="%s"></script>\n' % s for s in scripts)
    assert h.count("</head>") == 1, chemin
    return h.replace("</head>", balises + "</head>")


def fichiers():
    """{chemin dans le dossier: octets}, plus l'empreinte des sources."""
    F = {}
    for c in sources():
        if c.endswith(".html"):
            continue
        F[c] = lire(c, True)
    F["entrainements/schemas.html"] = page("entrainements/schemas.html", ["../assets/hors-ligne.js", "../assets/logo-papara.js"]).encode()
    F["entrainements/2si-planeur.html"] = page("entrainements/2si-planeur.html", ["../assets/hors-ligne.js"]).encode()
    F["entrainements/multiphysique.html"] = page("entrainements/multiphysique.html", ["../assets/hors-ligne.js"]).encode()
    F["entrainements/usine.html"] = page("entrainements/usine.html", ["../assets/hors-ligne.js"]).encode()
    F["entrainements/2si-planeur/manifold/manifold-local.js"] = manifold_local().encode()
    logo = lire("assets/logo-papara.svg", True)
    F["assets/logo-papara.js"] = ('/* le logo du lycée, en texte (pas de fetch possible sur file://) */\nwindow.SIP_LOGO_PAPARA = "data:image/svg+xml;base64,%s";\n' % base64.b64encode(logo).decode()).encode()
    F["assets/hors-ligne.js"] = lire("outils/hors-ligne/hors-ligne.js", True)
    # l'empreinte : tout ce dont dépend le dossier (sources du site, outil, bibliothèque 3D)
    E = hashlib.sha256()
    for c in sorted(sources() + ["entrainements/2si-planeur/manifold/manifold.js", "entrainements/2si-planeur/manifold/manifold.wasm",
                                 "outils/hors-ligne/construire.py", "outils/hors-ligne/accueil.html", "outils/hors-ligne/hors-ligne.js"]):
        E.update(c.encode()); E.update(hashlib.sha256(lire(c, True)).digest())
    empreinte = E.hexdigest()[:16]
    accueil = lire("outils/hors-ligne/accueil.html").replace("__DATE__", DATE)
    F["OUVRIR-ICI.html"] = accueil.encode()
    F["index.html"] = accueil.encode()
    F["LISEZMOI.txt"] = ("SI Papara - les ateliers, sans internet\r\n=======================================\r\n\r\n"
                         "1. Garde tous les fichiers de ce dossier ensemble.\r\n2. Double-clique sur OUVRIR-ICI.html (Chrome ou Edge).\r\n"
                         "3. Choisis l'atelier 3D (comme Onshape), l'atelier schemas (comme Schemaplic et CADe SIMU),\r\n   l'usine 3D (comme Factory I/O) ou le modele multiphysique (comme Simscape).\r\n\r\n"
                         "Le travail reste sur cet ordinateur. Il n'est pas envoye au professeur.\r\n"
                         "Pour le garder ou le donner : page d'accueil, bouton << Enregistrer mon travail dans un fichier >>.\r\n\r\n"
                         "Le site complet (compte, notes, series) : https://si.ka-ilei.com\r\nVersion du %s (empreinte %s).\r\n" % (DATE, empreinte)).encode("utf-8")
    F["hors-ligne.json"] = json.dumps({"empreinte": empreinte, "date": DATE}).encode()
    return F, empreinte


def ecrire_zip(F):
    tampon = io.BytesIO()
    with zipfile.ZipFile(tampon, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for c in sorted(F):
            i = zipfile.ZipInfo(DOSSIER + "/" + c, date_time=(2026, 1, 1, 0, 0, 0)); i.compress_type = zipfile.ZIP_DEFLATED; i.external_attr = 0o644 << 16
            z.writestr(i, F[c])
    return tampon.getvalue()


def empreinte_du_zip():
    try:
        with zipfile.ZipFile(ZIP) as z:
            return json.loads(z.read(DOSSIER + "/hors-ligne.json"))
    except Exception:
        return None


if __name__ == "__main__":
    ancien = empreinte_du_zip()
    DATE = (ancien or {}).get("date", "")
    if "--verifier" in sys.argv:
        _, e = fichiers()
        if ancien and ancien.get("empreinte") == e:
            print("à jour (empreinte %s, version du %s)" % (e, ancien.get("date"))); sys.exit(0)
        print("PAS À JOUR : relancer python3 outils/hors-ligne/construire.py (zip : %s, sources : %s)" % ((ancien or {}).get("empreinte"), e)); sys.exit(1)
    import datetime
    MOIS = "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split()
    j = datetime.date.today(); DATE = "%d %s %d" % (j.day, MOIS[j.month - 1], j.year) if j.day > 1 else "1er %s %d" % (MOIS[j.month - 1], j.year)
    F, e = fichiers()
    if ancien and ancien.get("empreinte") == e:      # rien n'a changé : on garde la date (et donc le même zip)
        DATE = ancien["date"]; F, e = fichiers()
    os.makedirs(os.path.dirname(ZIP), exist_ok=True)
    data = ecrire_zip(F)
    with open(ZIP, "wb") as f:
        f.write(data)
    print("%s : %d fichiers, %.1f Mo (%.1f Mo une fois décompressé), empreinte %s" % (os.path.relpath(ZIP, RACINE), len(F), len(data) / 1e6, sum(len(v) for v in F.values()) / 1e6, e))
    if "--dossier" in sys.argv:
        D = sys.argv[sys.argv.index("--dossier") + 1]
        for c, v in F.items():
            p = os.path.join(D, DOSSIER, c); os.makedirs(os.path.dirname(p), exist_ok=True)
            with open(p, "wb") as f:
                f.write(v)
        print("dossier écrit dans", os.path.join(D, DOSSIER))
