#!/usr/bin/env python3
"""Usine 3D : la feuille de style de l'éditeur de programme (Ladder, GRAFCET, logigramme, texte).

L'éditeur (entrainements/schemas/programme.js) vit dans deux pages : Schéma simu et l'Usine 3D. Son style est écrit une seule
fois, dans entrainements/schemas.html ; cet outil en tire entrainements/usine/programme.css (rien à y corriger à la main).

  python3 outils/usine/css_programme.py              refaire le fichier
  python3 outils/usine/css_programme.py --verifier   dire s'il est à jour (code 1 sinon)
"""
import re, sys
from pathlib import Path

R = Path(__file__).resolve().parents[2]
SOURCE, PROG, SORTIE = R / "entrainements/schemas.html", R / "entrainements/schemas/programme.js", R / "entrainements/usine/programme.css"
# ce que la page donne elle-même (feuille du site), ou qui n'est pas à l'éditeur
SANS = {"sc-app", "sc-vue", "machine", "ma-cote", "chrono", "sc-alerte"}


def regles(css):
    """[(tête, corps, enfants)] ; enfants : les règles d'un @media, sinon None"""
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    i, L = 0, []
    while i < len(css):
        j = css.find("{", i)
        if j < 0:
            break
        tete, n, k = css[i:j].strip(), 1, j + 1
        while n and k < len(css):
            n += (css[k] == "{") - (css[k] == "}")
            k += 1
        corps = css[j + 1:k - 1].strip()
        L.append((tete, corps, regles(corps) if tete.startswith("@media") or tete.startswith("@supports") else None))
        i = k
    return L


def classes_editeur():
    js = PROG.read_text(encoding="utf-8")
    C = set()
    for m in re.finditer(r'class(?:Name)?\s*=\s*\\?["`\']([^"`\']*)', js):
        C.update(re.findall(r"[a-zA-Z][\w-]*", re.sub(r"\$\{[^}]*\}?", " ", m.group(1))))
    C.update(re.findall(r'["\s`]((?:pg|ld|gf|fb|st|lv)-[\w-]+)', js))
    return C | {"sc-d", "sc-prog", "d-tete", "d-corps", "d-x", "d-h", "sc-live", "seg", "seg-lang", "ld", "gf", "fb", "live", "on", "sel", "err", "erreur", "alerte", "info", "ok", "ko", "cmp", "av", "val", "msgs", "pastille", "rang", "discret", "vide", "flash"}


def choisir(L, C):
    out = []
    for tete, corps, enf in L:
        if enf is not None:
            dedans = choisir(enf, C)
            if dedans:
                out.append(f"{tete}{{\n" + "\n".join("  " + x for x in dedans) + "\n}")
            continue
        if tete.startswith("@"):
            if tete.startswith("@keyframes") and re.search(r"flash|pg|ld|gf|lv", tete):
                out.append(f"{tete}{{{corps}}}")
            continue
        S = []
        for s in re.split(r",(?![^(]*\))", tete):
            s, k = s.strip(), set(re.findall(r"\.([\w-]+)", s))
            if k and k <= C and not (k & SANS) and "#" not in s and not s.startswith("body"):
                S.append(s)
        if S:
            out.append(",".join(S) + "{" + re.sub(r"\s+", " ", corps) + "}")
    return out


def faire():
    html = SOURCE.read_text(encoding="utf-8")
    css = html[html.index("<style>") + 7:html.index("</style>")]
    L = choisir(regles(css), classes_editeur())
    return ("/* SI Papara — Usine 3D : le style de l'éditeur de programme. FICHIER FABRIQUÉ : tiré d'entrainements/schemas.html par\n"
            "   outils/usine/css_programme.py ; ne le corrige pas ici. */\n" + "\n".join(L) + "\n")


neuf = faire()
if "--verifier" in sys.argv:
    ok = SORTIE.exists() and SORTIE.read_text(encoding="utf-8") == neuf
    print("programme.css : " + ("à jour" if ok else "à refaire (python3 outils/usine/css_programme.py)"))
    sys.exit(0 if ok else 1)
SORTIE.write_text(neuf, encoding="utf-8")
print(f"{SORTIE.relative_to(R)} : {neuf.count(chr(10))} lignes, {len(neuf)} octets")
