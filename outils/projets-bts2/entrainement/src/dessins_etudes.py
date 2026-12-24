# -*- coding: utf-8 -*-
"""Les dessins de l'étape 2 : un par partie (ce que l'étudiant doit étudier, avec ses données ; « ? » : à lui de choisir).
Fond blanc et couleurs fixes, comme les schémas du dossier de visite : le même dessin sert au site, à l'impression et au Word.
FIG[partie]() → (svg, titre)."""

NAVY, GRIS, ORANGE, TEXTE, BLEU, VERT, ROUGE, CLAIR = "#1F3864", "#6b7785", "#b45309", "#333a42", "#1c6fa8", "#1f7a45", "#b42318", "#eef3fa"
JAUNE = "#fff4dc"


def esc(t):
    return str(t).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def T(x, y, t, s=16, c=TEXTE, a="start", b=False):
    return f'<text x="{x:g}" y="{y:g}" font-size="{s}" fill="{c}"' + (f' text-anchor="{a}"' if a != "start" else "") + (' font-weight="700"' if b else "") + f'>{esc(t)}</text>'


def L(x1, y1, x2, y2, c=NAVY, w=3, d=""):
    return f'<line x1="{x1:g}" y1="{y1:g}" x2="{x2:g}" y2="{y2:g}" stroke="{c}" stroke-width="{w}"' + (f' stroke-dasharray="{d}"' if d else "") + "/>"


def P(d, c=NAVY, w=2.5, f="none", x=""):
    return f'<path d="{d}" fill="{f}" stroke="{c}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"{x}/>'


def R(x, y, w, h, c=NAVY, f="#ffffff", e=2.5, r=7, d=""):
    return f'<rect x="{x:g}" y="{y:g}" width="{w:g}" height="{h:g}" rx="{r}" fill="{f}" stroke="{c}" stroke-width="{e}"' + (f' stroke-dasharray="{d}"' if d else "") + "/>"


def O(x, y, r, c=NAVY, f="#ffffff", e=2.5):
    return f'<circle cx="{x:g}" cy="{y:g}" r="{r:g}" fill="{f}" stroke="{c}" stroke-width="{e}"/>'


def fleche(x, y, dx, dy, c=NAVY, t=9):
    """une pointe de flèche au point (x, y), dans la direction (dx, dy)"""
    px, py = -dy, dx
    return f'<path d="M{x:g} {y:g}L{x - t * dx + .5 * t * px:g} {y - t * dy + .5 * t * py:g}L{x - t * dx - .5 * t * px:g} {y - t * dy - .5 * t * py:g}Z" fill="{c}"/>'


def svg(w, h, corps):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" font-family="Arial, Helvetica, sans-serif"><rect width="{w}" height="{h}" fill="#ffffff"/>' + "".join(corps) + "</svg>"


def bloc(x, y, w, h, titre, lignes=(), c=NAVY, f="#ffffff", neuf=False, s=17):
    """une boîte avec son titre et une à quatre lignes ; neuf : cadre en tirets orange (à choisir)"""
    o = [R(x, y, w, h, ORANGE if neuf else c, JAUNE if neuf else f, 2.5, 8, "9 6" if neuf else "")]
    n = len(lignes); y0 = y + h / 2 - 10.5 * n + 6
    o.append(T(x + w / 2, y0, titre, s, NAVY, "middle", True))
    for i, l in enumerate(lignes):
        o.append(T(x + w / 2, y0 + 21 * (i + 1), l, 15, TEXTE, "middle"))
    return "".join(o)


def inconnue(x, y, s=22):
    return T(x, y, "?", s, ORANGE, "middle", True)


# ---------------------------------------------------------------- petits dessins (centre x, y ; environ 60 × 52)
def ic(nom, x, y):
    c = NAVY
    if nom == "bureau":
        return R(x - 26, y - 22, 34, 25, c, CLAIR, 2.2, 3) + L(x - 9, y + 3, x - 9, y + 10, c, 2.2) + L(x - 18, y + 10, x, y + 10, c, 2.2) + L(x - 32, y + 18, x + 32, y + 18, c, 2.6) + R(x + 15, y - 6, 12, 24, c, "#fff", 2.2, 2)
    if nom == "coffret":
        return R(x - 21, y - 26, 42, 50, c, CLAIR, 2.4, 4) + R(x - 14, y - 18, 28, 11, c, "#fff", 1.8, 2) + L(x - 7, y - 18, x - 7, y - 7, c, 1.6) + L(x, y - 18, x, y - 7, c, 1.6) + L(x + 7, y - 18, x + 7, y - 7, c, 1.6) + P(f"M{x + 2} {y - 1}l-7 11h6l-3 10l9 -13h-6l3 -8z", ORANGE, 1.2, "#f3b45a")
    if nom == "moteur":
        return O(x, y, 25, c, CLAIR, 2.6) + T(x, y + 2, "M", 19, c, "middle", True) + T(x, y + 17, "3~", 12, c, "middle")
    if nom == "moteur1":
        return O(x, y, 25, c, CLAIR, 2.6) + T(x, y + 2, "M", 19, c, "middle", True) + T(x, y + 17, "1~", 12, c, "middle")
    if nom == "pompe":
        return O(x, y, 25, BLEU, "#e6f2fa", 2.6) + P(f"M{x - 13} {y - 21}L{x + 25} {y}L{x - 13} {y + 21}", BLEU, 2.4)
    if nom == "lampe":
        return O(x, y - 3, 21, c, "#fff8d6", 2.4) + L(x - 15, y - 18, x + 15, y + 12, c, 2.2) + L(x + 15, y - 18, x - 15, y + 12, c, 2.2)
    if nom == "projecteur":
        return L(x - 10, y + 26, x - 10, y - 18, c, 3) + P(f"M{x - 10} {y - 18}h24l6 12h-24z", c, 2.2, "#fff8d6") + P(f"M{x + 2} {y - 2}l-6 16M{x + 12} {y - 2}l2 18M{x + 20} {y - 4}l10 15", "#d99a00", 2)
    if nom == "prise":
        return O(x, y, 24, c, CLAIR, 2.4) + O(x - 8, y + 3, 3.4, c, c, 1) + O(x + 8, y + 3, 3.4, c, c, 1) + O(x, y - 10, 3, c, "#fff", 2)
    if nom == "soudure":
        return R(x - 24, y - 18, 34, 34, c, CLAIR, 2.4, 4) + O(x - 7, y - 4, 7, c, "#fff", 2) + P(f"M{x + 10} {y + 6}c12 0 6 -20 18 -20", c, 2.4) + P(f"M{x + 28} {y - 14}l-3 8M{x + 27} {y - 18}l5 -6M{x + 32} {y - 12}l7 1M{x + 21} {y - 20}l-3 -6", ORANGE, 2)
    if nom == "clim":
        return R(x - 28, y - 18, 56, 26, c, CLAIR, 2.4, 5) + L(x - 21, y + 1, x + 21, y + 1, c, 2) + P(f"M{x - 16} {y + 14}c-3 5 3 5 0 10M{x} {y + 14}c-3 5 3 5 0 10M{x + 16} {y + 14}c-3 5 3 5 0 10", BLEU, 2)
    if nom == "ventilateur":
        return O(x, y, 25, c, CLAIR, 2.4) + "".join(f'<path d="M{x} {y}c-9 -8 -5 -20 5 -19c5 1 5 12 -5 19z" fill="{BLEU}" transform="rotate({a} {x} {y})"/>' for a in (0, 120, 240)) + O(x, y, 3.5, c, c, 1)
    if nom == "secours":
        return R(x - 27, y - 17, 54, 32, VERT, "#dff3e6", 2.4, 4) + P(f"M{x - 13} {y - 1}h19M{x - 1} {y - 9}l9 8l-9 8", VERT, 3.4)
    if nom == "agitateur":
        return P(f"M{x - 22} {y - 8}v28h44v-28", BLEU, 2.4, "#e6f2fa") + L(x, y - 24, x, y + 10, c, 2.4) + P(f"M{x - 13} {y + 6}l13 5l13 -5", c, 3) + R(x - 8, y - 28, 16, 12, c, CLAIR, 2, 2)
    if nom == "automate":
        return R(x - 27, y - 20, 54, 38, c, CLAIR, 2.4, 3) + "".join(O(x - 18 + 9 * i, y - 13, 2.2, c, "#fff", 1.4) for i in range(5)) + "".join(O(x - 18 + 9 * i, y + 11, 2.2, c, "#fff", 1.4) for i in range(5)) + T(x, y + 3, "API", 12, c, "middle", True)
    if nom == "voiture":
        return P(f"M{x - 30} {y + 12}v-12l8 -4l8 -14h24l10 14l10 4v12z", c, 2.4, CLAIR) + P(f"M{x - 11} {y - 5}l5 -9h8v9zM{x + 6} {y - 14}h7l6 9h-13z", c, 1.6, "#fff") + O(x - 16, y + 13, 7, c, "#fff", 2.4) + O(x + 17, y + 13, 7, c, "#fff", 2.4)
    if nom == "fourgon":
        return P(f"M{x - 32} {y + 12}v-32h36v32zM{x + 4} {y + 12}v-22h14l12 12v10z", c, 2.4, CLAIR) + P(f"M{x + 9} {y - 5}h7l7 7h-14z", c, 1.6, "#fff") + O(x - 17, y + 13, 7, c, "#fff", 2.4) + O(x + 17, y + 13, 7, c, "#fff", 2.4)
    if nom == "borne":
        return R(x - 13, y - 26, 26, 48, c, CLAIR, 2.4, 4) + R(x - 7, y - 19, 14, 10, c, "#fff", 1.8, 2) + P(f"M{x + 2} {y - 4}l-6 9h5l-2 8l7 -10h-5l2 -7z", ORANGE, 1, "#f3b45a")
    if nom == "telephone":
        return R(x - 13, y - 25, 26, 48, c, CLAIR, 2.4, 5) + L(x - 5, y - 20, x + 5, y - 20, c, 2) + P(f"M{x - 7} {y - 9}h14v12h-8l-4 5v-5h-2z", ROUGE, 1.8, "#fde4e1")
    if nom == "gardien":
        return O(x, y - 15, 9, c, CLAIR, 2.4) + P(f"M{x - 17} {y + 20}c0 -26 34 -26 34 0z", c, 2.4, CLAIR) + P(f"M{x - 11} {y - 18}h22", c, 3)
    if nom == "sirene":
        return P(f"M{x - 14} {y + 14}v-12a14 14 0 0 1 28 0v12z", ROUGE, 2.4, "#fde4e1") + L(x - 20, y + 15, x + 20, y + 15, c, 3) + P(f"M{x - 24} {y - 8}l-6 -5M{x + 24} {y - 8}l6 -5M{x} {y - 20}v-7", ROUGE, 2.4)
    raise KeyError(nom)


# ---------------------------------------------------------------- schéma unifilaire d'un tableau
def uni(source, amont, tableau, departs, note="", W=1000):
    """source : (titre, lignes) ; amont : (câble, longueur, enterré ?) ; tableau : (titre, ligne) ;
    departs : dict(rep, cable, L, icone, nom [1 ou 2 lignes], p, garde (câble existant gardé), enterre)"""
    o = [bloc(20, 22, 212, 88, source[0], source[1])]
    cg = GRIS if amont[2] != "neuf" else NAVY
    o += [L(232, 66, 402, 66, cg, 5, "14 8" if amont[2] == "enterre" else ""), fleche(412, 66, 1, 0, cg, 13)]
    o += [T(317, 52, amont[0], 16, cg, "middle", True), T(317, 90, amont[1], 16, cg, "middle")]
    o += [R(412, 22, W - 432, 88, ORANGE, JAUNE, 2.5, 8, "9 6"), T(436, 58, tableau[0], 21, NAVY, "start", True), T(436, 88, tableau[1], 16, TEXTE)]
    n = len(departs); pas = (W - 40) / n; xs = [20 + pas * (i + .5) for i in range(n)]; xb = 700
    o += [L(xb, 110, xb, 150, NAVY, 5), L(min(xs[0] - 10, xb), 150, max(xs[-1] + 10, xb), 150, NAVY, 6)]
    for x, d in zip(xs, departs):
        g = GRIS if d.get("garde") else NAVY
        o += [L(x, 150, x, 176, NAVY, 3), R(x - 40, 176, 80, 42, ORANGE, JAUNE, 2.2, 5, "7 5"), T(x - 9, 203, d["rep"], 17, NAVY, "middle", True), inconnue(x + 24, 205, 21)]
        o += [L(x, 218, x, 326, g, 3.4, "10 7" if d.get("enterre") else "")]
        o += [T(x + 11, 252, d["cable"], 15, g if d["cable"] != "?" else ORANGE, "start", d["cable"] == "?"), T(x + 11, 273, d["L"], 15, g)] + ([T(x + 11, 294, "enterré", 14, g)] if d.get("enterre") else [])
        o.append(ic(d["icone"], x, 356))
        for i, l in enumerate(d["nom"]):
            o.append(T(x, 408 + 19 * i, l, 15.5, NAVY, "middle", True))
        o.append(T(x, 408 + 19 * len(d["nom"]), d["p"], 15, TEXTE, "middle"))
    H = 408 + 19 * max(len(d["nom"]) for d in departs) + 26
    o += [L(24, H + 8, W - 24, H + 8, "#c9d2dc", 1.5), inconnue(34, H + 37, 20), T(48, H + 36, "à toi de choisir", 15, TEXTE), L(186, H + 31, 226, H + 31, GRIS, 4), T(234, H + 36, "câble existant, gardé", 15, TEXTE)]
    if note:
        o.append(T(W - 24, H + 36, note, 15, TEXTE, "end"))
    return svg(W, int(H + 54), o)


FIG = {}


def fig(pid, titre):
    def deco(fn):
        FIG[pid] = lambda: (fn(), titre)
        return fn
    return deco


@fig("E1-1", "Ce que tu étudies : le nouveau TGBT et ses cinq départs")
def e11():
    return uni(("Réseau EDT", ["220/380 V – 60 Hz", "Ik3 max : 7 kA"]), ("4 × 35 mm²", "15 m", "garde"), ("Nouveau TGBT", "Appareil de tête, différentiel, compteurs, enveloppe : ?"), [
        dict(rep="Q1", cable="5G10", L="10 m", icone="bureau", nom=["Bureaux"], p="13 kW", garde=1),
        dict(rep="Q2", cable="5G10", L="35 m", icone="coffret", nom=["Coffret atelier"], p="18 kW", garde=1),
        dict(rep="Q3", cable="5G6", L="25 m", icone="coffret", nom=["Coffret magasin"], p="14 kW", garde=1),
        dict(rep="Q4", cable="5G4", L="50 m", icone="coffret", nom=["Unité de traitement"], p="4,5 kW", garde=1, enterre=1),
        dict(rep="Q5", cable="3G1,5", L="40 m", icone="projecteur", nom=["Parking"], p="0,75 kW", garde=1)], "Schéma TT, prise de terre : voir l'onglet « Le cas »")


@fig("E1-2", "Ce que tu étudies : le nouveau coffret de l'atelier")
def e12():
    return uni(("TGBT, départ Q2", ["disjoncteur 40 A", "Ik3 max : 7 kA"]), ("5G10", "35 m", "garde"), ("Nouveau coffret de l'atelier", "Contacteur général, différentiels, coffret : ?"), [
        dict(rep="Q1", cable="?", L="18 m", icone="soudure", nom=["Poste à souder"], p="9 kVA"),
        dict(rep="Q2", cable="?", L="12 m", icone="moteur", nom=["Compresseur"], p="5,5 kW"),
        dict(rep="Q3", cable="?", L="15 m", icone="ventilateur", nom=["Extracteur"], p="0,75 kW"),
        dict(rep="Q4", cable="?", L="8 m", icone="moteur", nom=["Perceuse"], p="1,1 kW"),
        dict(rep="Q5", cable="?", L="22 m", icone="prise", nom=["Prises 16 A"], p="3 kW"),
        dict(rep="Q6", cable="?", L="30 m", icone="lampe", nom=["Éclairage"], p="1 kW")], "Atelier : poussière, projections d'eau, 35 °C")


@fig("E1-3", "Ce que tu étudies : le nouveau coffret du magasin")
def e13():
    return uni(("TGBT, départ Q3", ["disjoncteur 25 A", "Ik3 max : 7 kA"]), ("5G6 recoupé", "25 m", "garde"), ("Nouveau coffret du magasin", "Interrupteur de tête, horloge, coffret : ?"), [
        dict(rep="Q1", cable="?", L="20 m", icone="lampe", nom=["Zone 1", "caisses"], p="1,2 kW"),
        dict(rep="Q2", cable="?", L="35 m", icone="lampe", nom=["Zone 2", "allées"], p="1,2 kW"),
        dict(rep="Q3", cable="?", L="45 m", icone="lampe", nom=["Zone 3", "réserve"], p="1,2 kW"),
        dict(rep="Q4", cable="?", L="30 m", icone="prise", nom=["Prises", "et caisses"], p="4,5 kW"),
        dict(rep="Q5", cable="?", L="35 m", icone="clim", nom=["Climatiseur", "n° 1"], p="1,9 kW"),
        dict(rep="Q6", cable="?", L="40 m", icone="clim", nom=["Climatiseur", "n° 2"], p="1,9 kW"),
        dict(rep="Q7", cable="?", L="30 m", icone="secours", nom=["Secours", "et alarme"], p="0,2 kW")], "Faux plafond, 35 °C")


@fig("E1-4", "Ce que tu étudies : l'alimentation de l'unité de traitement")
def e14():
    o = [bloc(20, 30, 190, 92, "TGBT, départ Q4", ["Ik3 max : 7 kA", "disjoncteur : ?"])]
    o += [L(210, 76, 392, 76, GRIS, 5, "14 8"), fleche(404, 76, 1, 0, GRIS, 13), T(301, 62, "5G4 existant", 16, GRIS, "middle", True), T(301, 100, "50 m, enterré", 16, GRIS, "middle")]
    # l'auvent et le coffret neuf
    o += [P("M390 26L980 6", GRIS, 4), P("M960 8v300", GRIS, 3), T(956, 40, "auvent", 15, GRIS, "end")]
    o += [R(404, 52, 216, 236, ORANGE, JAUNE, 2.6, 8, "9 6"), T(512, 78, "Nouveau coffret : ?", 17, NAVY, "middle", True)]
    # sectionneur à poignée, disjoncteur, contacteur, arrêt d'urgence
    o += [L(440, 96, 440, 262, NAVY, 3), R(420, 100, 40, 32, NAVY, "#fff", 2.2, 4), P("M432 124l14 -16", ROUGE, 5), T(470, 121, "sectionneur ?", 15)]
    o += [R(420, 146, 40, 32, NAVY, "#fff", 2.2, 4), P("M434 156l12 12M446 156l-12 12", NAVY, 2.4), T(470, 167, "disjoncteur ?", 15)]
    o += [R(420, 192, 40, 32, NAVY, "#fff", 2.2, 4), T(440, 213, "KM", 13, NAVY, "middle", True), T(470, 213, "contacteur ?", 15)]
    o += [O(440, 256, 15, ROUGE, "#f4c542", 3), O(440, 256, 8, ROUGE, ROUGE, 1), T(470, 261, "arrêt d'urgence ?", 15)]
    # l'armoire du fournisseur
    o += [L(620, 170, 700, 170, NAVY, 4), fleche(712, 170, 1, 0, NAVY, 13), T(664, 156, "5 m", 15, NAVY, "middle")]
    o += [R(712, 92, 226, 152, NAVY, CLAIR, 2.6, 8), T(825, 118, "Armoire du fournisseur", 16, NAVY, "middle", True), T(825, 140, "(gardée, IP55)", 15, TEXTE, "middle"), T(728, 172, "ES1 – ES2 : arrêt d'urgence", 14), T(728, 196, "Défaut général : contact sec", 14), T(728, 226, "16 A au plus, courbe C", 14, NAVY, "start", True)]
    for x, n, t, p in ((420, "pompe", "Pompe de relevage", "2,2 kW"), (570, "agitateur", "Agitateur", "0,37 kW"), (700, "pompe", "Pompe doseuse", "90 W"), (850, "automate", "Automate", "300 VA")):
        o += [ic(n, x, 380), T(x, 430, t, 15.5, NAVY, "middle", True), T(x, 450, p, 15, TEXTE, "middle")]
    o += [L(420, 330, 850, 330, NAVY, 3), L(825, 244, 825, 330, NAVY, 3)] + [L(x, 330, x, 353, NAVY, 3) for x in (420, 570, 700, 850)]
    # l'alerte
    o += [bloc(20, 196, 190, 84, "Agent d'astreinte", ["prévenu jour et nuit"], neuf=False), L(404, 238, 224, 238, ROUGE, 2.6, "3 6"), fleche(212, 238, -1, 0, ROUGE, 12), T(308, 226, "alerte : ?", 16, ORANGE, "middle", True), ic("telephone", 48, 330), T(76, 330, "« défaut général »", 14.5, TEXTE), T(76, 350, "« plus de courant »", 14.5, TEXTE)]
    o += [L(24, 474, 976, 474, "#c9d2dc", 1.5), inconnue(34, 503, 20), T(48, 502, "à toi de choisir", 15), T(976, 502, "Dehors, à 200 m du lagon : air salé, projections d'eau", 15, TEXTE, "end")]
    return svg(1000, 520, o)


def pied(o, y, droite="", garde=False):
    o += [L(24, y, 976, y, "#c9d2dc", 1.5), inconnue(34, y + 29, 20), T(48, y + 28, "à toi de choisir", 15)]
    if garde:
        o += [L(186, y + 23, 226, y + 23, GRIS, 4), T(234, y + 28, "existant, gardé", 15)]
    if droite:
        o.append(T(976, y + 28, droite, 15, TEXTE, "end"))
    return svg(1000, int(y + 46), o)


def soleil(x, y, r=20):
    import math
    return O(x, y, r, "#d99a00", "#ffd75e", 2.4) + "".join(L(x + (r + 6) * math.cos(a), y + (r + 6) * math.sin(a), x + (r + 15) * math.cos(a), y + (r + 15) * math.sin(a), "#d99a00", 3) for a in [k * math.pi / 4 for k in range(8)])


@fig("E2-1", "Ce que tu étudies : le solaire, l'onduleur et la batterie")
def e21():
    o = [soleil(58, 52)]
    # l'ombrière
    o += [P("M96 78L352 44L368 84L112 118z", NAVY, 2.6, "#d7e4f5")] + [L(96 + 32 * i, 78 - 4.25 * i, 112 + 32 * i, 118 - 4.25 * i, NAVY, 1.6) for i in range(1, 8)] + [L(104, 98, 360, 64, NAVY, 1.6)]
    o += [L(128, 116, 128, 208, GRIS, 4), L(340, 88, 340, 208, GRIS, 4), L(84, 208, 384, 208, GRIS, 3), ic("fourgon", 190, 192), ic("fourgon", 276, 192)]
    o += [T(236, 142, "panneaux : ?", 17, ORANGE, "middle", True), T(20, 236, "Ombrière de 175 m² : combien de panneaux ?", 15.5, NAVY, "start", True), T(20, 258, "Quatre chaînes de 20, à 30 m de l'onduleur", 15)]
    # continu → onduleur → alternatif → TGBT
    o += [L(364, 78, 446, 78, ROUGE, 3.4), fleche(458, 78, 1, 0, ROUGE, 12), T(408, 66, "câble : ?", 15, ORANGE, "middle", True)]
    o += [bloc(458, 34, 128, 88, "Coffret continu", ["?"], neuf=True, s=15.5), L(586, 78, 622, 78, ROUGE, 3.4), fleche(634, 78, 1, 0, ROUGE, 12)]
    o += [bloc(634, 34, 128, 88, "Onduleur", ["?"], neuf=True), L(762, 78, 806, 78, NAVY, 3.4), fleche(818, 78, 1, 0, NAVY, 12), T(790, 66, "?", 19, ORANGE, "middle", True)]
    o += [R(818, 34, 162, 88, NAVY, CLAIR, 2.6, 8), T(899, 66, "TGBT", 18, NAVY, "middle", True), T(899, 90, "bâtiment : 50 400", 14.5, TEXTE, "middle"), T(899, 109, "kWh par an", 14.5, TEXTE, "middle")]
    # batterie et sortie secourue
    o += [L(672, 122, 672, 184, ROUGE, 3.4), bloc(608, 186, 128, 76, "Batterie", ["?"], neuf=True)]
    o += [L(738, 122, 738, 150, VERT, 3.4), L(738, 150, 838, 150, VERT, 3.4), L(838, 150, 838, 190, VERT, 3.4), fleche(838, 202, 0, 1, VERT, 12), T(846, 172, "sortie secourue", 15, VERT, "start", True)]
    o += [R(772, 202, 208, 60, VERT, "#edf8f1", 2.4, 7), T(876, 227, "Chambre froide, lumière", 15.5, NAVY, "middle", True), T(876, 249, "5 h sans courant", 15, TEXTE, "middle")]
    # la journée : production au milieu du jour, fourgonnettes absentes
    x0, y0, w, h = 90, 420, 800, 96
    X = lambda t: x0 + w * t / 24
    import math
    pts = [(X(6 + 12 * i / 40), y0 - h * math.sin(math.pi * i / 40) ** 1.3) for i in range(41)]
    o += [T(20, 300, "La difficulté", 17, NAVY, "start", True), P("M" + "L".join(f"{a:.1f} {b:.1f}" for a, b in pts) + "z", "#d99a00", 2.4, "#ffe9a8"), T(X(12), y0 - 34, "soleil", 16, "#7a5600", "middle", True)]
    o += [L(x0, y0, x0 + w, y0, NAVY, 2.4)] + [T(X(t), y0 + 20, f"{t} h", 14.5, TEXTE, "middle") for t in (0, 6, 12, 18, 24)] + [L(X(t), y0 - 4, X(t), y0 + 4, NAVY, 2) for t in (0, 6, 12, 18, 24)]
    o += [R(X(7), y0 + 30, X(15) - X(7), 26, GRIS, "#eceff3", 2, 5), T(X(11), y0 + 48, "fourgonnettes en tournée", 15, TEXTE, "middle"), R(X(15), y0 + 30, X(24) - X(15), 26, BLEU, "#e6f2fa", 2, 5), T(X(19.5), y0 + 48, "au parking : on recharge", 15, BLEU, "middle", True)]
    return pied(o, 494, "Air salé : le lagon est à 300 m")


@fig("E2-2", "Ce que tu étudies : la recharge des cinq fourgonnettes")
def e22():
    o = [bloc(20, 30, 178, 96, "TGBT", ["tête : 63 A", "contrat : 36 kVA"])]
    o += [R(20, 150, 178, 60, ORANGE, JAUNE, 2.4, 7, "8 6"), T(109, 176, "Départ des bornes", 15.5, NAVY, "middle", True), T(109, 198, "?", 18, ORANGE, "middle", True), L(109, 126, 109, 150, NAVY, 4)]
    o += [L(198, 180, 406, 180, NAVY, 5, "14 8"), fleche(420, 180, 1, 0, NAVY, 13), T(306, 166, "câble : ?", 16, ORANGE, "middle", True), T(306, 205, "35 m, fourreau enterré", 15, NAVY, "middle")]
    o += [bloc(420, 132, 170, 96, "Coffret des bornes", ["protections : ?", "enveloppe : ?"], neuf=True, s=16)]
    o += [bloc(420, 26, 170, 72, "Gestionnaire", ["?"], neuf=True), P("M198 62H404", VERT, 2.4, "none", ' stroke-dasharray="4 6"'), fleche(416, 62, 1, 0, VERT, 11), T(306, 50, "courant du bâtiment", 15, VERT, "middle"), P("M505 98V120", VERT, 2.4, "none", ' stroke-dasharray="4 6"'), fleche(505, 131, 0, 1, VERT, 11)]
    o += [L(505, 228, 505, 262, NAVY, 5), L(76, 262, 836, 262, NAVY, 5)]
    for i in range(5):
        x = 76 + 190 * i
        o += [L(x, 262, x, 292, NAVY, 3), ic("borne", x, 320), P(f"M{x + 13} {322}c26 0 14 26 34 26", NAVY, 2.6), ic("fourgon", x + 80, 346), T(x - 2, 366, f"{5 + 3 * i} m", 15, NAVY, "middle", True), T(x + 80, 384, f"n° {i + 1}", 14.5, TEXTE, "middle")]
    o += [T(640, 60, "La nuit, de 15 h 30 à 7 h :", 16, NAVY, "start", True), T(640, 84, "le bâtiment prend 6 kVA au plus,", 15), T(640, 106, "les bornes se partagent le reste.", 15), T(640, 152, "Une borne : 11 kW, triphasée.", 15), T(640, 174, "Les cinq ensemble : 55 kW.", 15), T(640, 196, "Trop pour le contrat !", 15, ROUGE, "start", True)]
    return pied(o, 414, "Dehors, à 300 m du lagon")


@fig("E3-1", "Ce que tu étudies : l'alimentation et la commande de la pompe sprinkler")
def e31():
    o = [R(20, 24, 250, 206, NAVY, CLAIR, 2.6, 8), T(145, 50, "TGBT de l'entrepôt", 17, NAVY, "middle", True)]
    o += [L(60, 66, 60, 96, NAVY, 5), L(60, 96, 200, 96, NAVY, 5), T(74, 84, "arrivée, Ik3 max : 12 kA", 14.5)]
    o += [L(200, 96, 200, 122, NAVY, 3), R(150, 122, 100, 40, NAVY, "#fff", 2.2, 5), T(200, 140, "Interrupteur", 13.5, NAVY, "middle", True), T(200, 155, "général", 13.5, NAVY, "middle", True), L(200, 162, 200, 184, NAVY, 3), T(200, 204, "tout l'entrepôt", 14.5, TEXTE, "middle")]
    o += [L(60, 96, 60, 128, ROUGE, 4), R(34, 128, 86, 52, ORANGE, JAUNE, 2.4, 6, "8 6"), T(77, 150, "Départ", 15, NAVY, "middle", True), T(77, 171, "?", 18, ORANGE, "middle", True), L(60, 180, 60, 262, ROUGE, 4), L(60, 262, 612, 262, ROUGE, 4), L(612, 262, 612, 142, ROUGE, 4), fleche(612, 130, 0, -1, ROUGE, 13)]
    # le trajet : 30 m sous les sprinklers, 65 m dehors
    o += [P("M290 128L392 96L494 128V246H290z", GRIS, 2.4, "#f6f8fa"), T(392, 150, "entrepôt", 15.5, GRIS, "middle", True)] + [P(f"M{x} 164v10M{x - 6} 180l-4 12M{x} 180v14M{x + 6} 180l4 12", BLEU, 2.2) for x in (330, 392, 454)] + [T(392, 222, "30 m sous les sprinklers", 14.5, BLEU, "middle")]
    o += [T(552, 224, "65 m", 15, NAVY, "middle"), T(552, 243, "dehors", 15, NAVY, "middle"), T(336, 290, "câble : ?", 17, ORANGE, "middle", True), T(336, 312, "95 m en tout, 40 °C", 15, NAVY, "middle")]
    # l'armoire
    o += [bloc(560, 26, 200, 104, "Armoire de la pompe", ["démarreur : ?", "surveillance : ?", "enveloppe : ?"], neuf=True)]
    o += [L(760, 78, 838, 78, NAVY, 4), ic("moteur", 864, 78), T(864, 124, "Pompe : 37 kW, 68 A", 15.5, NAVY, "middle", True), T(864, 145, "étoile-triangle", 15, TEXTE, "middle")]
    # les pressostats et les alarmes
    o += [R(690, 186, 120, 62, ORANGE, JAUNE, 2.4, 7, "8 6"), T(750, 211, "2 pressostats", 15, NAVY, "middle", True), T(750, 236, "?", 18, ORANGE, "middle", True), L(750, 186, 706, 144, NAVY, 2.6), fleche(696, 134, -.72, -.69, NAVY, 11)]
    o += [L(660, 130, 660, 290, ROUGE, 2.6, "3 6"), L(660, 290, 716, 290, ROUGE, 2.6, "3 6"), fleche(728, 290, 1, 0, ROUGE, 11), T(738, 284, "surcharge, manque de courant :", 14.5), T(738, 304, "on prévient, on ne coupe pas", 14.5, ROUGE, "start", True)]
    return pied(o, 336, "Exigences A à F de l'assureur : onglet « Le cas »")


@fig("E3-2", "Ce que tu étudies : les alarmes, du local pompe au poste de garde")
def e32():
    o = [R(20, 24, 268, 266, NAVY, CLAIR, 2.6, 8), T(154, 50, "Local pompe", 17, NAVY, "middle", True)]
    infos = ["pompe en marche", "défaut de démarrage", "absence de tension", "surcharge", "niveau bas de la cuve", "eau qui coule", "petite pompe trop longtemps"]
    for i, t in enumerate(infos):
        y = 78 + 30 * i
        o += [O(44, y - 5, 5, NAVY, "#fff", 2), T(58, y, t, 15), L(262, y - 5, 306, y - 5, NAVY, 2)]
    o += [L(306, 73, 306, 253, NAVY, 3), L(306, 163, 336, 163, NAVY, 3), fleche(348, 163, 1, 0, NAVY, 11)]
    o += [bloc(348, 94, 196, 138, "Coffret d'alarme", ["télétransmetteur : ?", "alimentation : ?", "batteries : ?", "enveloppe : ?"], neuf=True)]
    o += [T(446, 256, "36 h sans courant,", 15, TEXTE, "middle"), T(446, 276, "puis 30 min d'alarme", 15, TEXTE, "middle")]
    o += [L(544, 188, 744, 188, NAVY, 5, "14 8"), fleche(758, 188, 1, 0, NAVY, 13), T(650, 174, "câble : ?", 16, ORANGE, "middle", True), T(650, 213, "130 m, fourreau", 15, NAVY, "middle"), T(650, 233, "où l'eau peut entrer", 15, NAVY, "middle")]
    o += [R(758, 128, 222, 162, NAVY, CLAIR, 2.6, 8), T(869, 152, "Poste de garde", 17, NAVY, "middle", True), R(776, 166, 118, 104, ORANGE, JAUNE, 2.4, 7, "8 6"), T(835, 192, "Tableau", 15.5, NAVY, "middle", True), T(835, 212, "du gardien", 15.5, NAVY, "middle", True), T(835, 246, "?", 22, ORANGE, "middle", True), ic("gardien", 938, 226)]
    o += [P("M544 126C620 60 700 46 780 46", ROUGE, 2.6, "none", ' stroke-dasharray="3 7"'), fleche(792, 46, 1, 0, ROUGE, 12), T(640, 54, "4G", 16, ROUGE, "middle", True), ic("telephone", 822, 52), ic("telephone", 866, 52), T(890, 48, "M. Teai,", 15), T(890, 68, "le directeur", 15)]
    return pied(o, 312, "Tout est en 24 V continu")


@fig("E4-1", "Ce que tu étudies : la surveillance de la chaudière")
def e41():
    # la chaudière
    o = [R(30, 60, 210, 170, NAVY, CLAIR, 2.8, 10), T(135, 92, "Chaudière au gaz", 17, NAVY, "middle", True), T(135, 114, "150 kW, eau à 85 °C", 15, TEXTE, "middle"), P("M112 206c-10 -20 8 -26 6 -46c18 12 26 24 22 34c6 -2 8 -8 8 -12c10 14 6 30 -6 38h-22z", ORANGE, 2.4, "#ffd9a8"), L(135, 60, 135, 26, GRIS, 7), P("M130 20c-6 -8 6 -8 0 -16", GRIS, 2.4)]
    # départ d'eau chaude avec les deux doigts de gant
    o += [L(240, 84, 380, 84, ROUGE, 9), T(330, 112, "départ d'eau chaude", 14.5, TEXTE, "middle")]
    for x, t in ((276, "θ"), (336, "p")):
        o += [L(x, 80, x, 58, NAVY, 4), O(x, 42, 16, ORANGE, JAUNE, 2.4), T(x, 48, t, 17, NAVY, "middle", True)]
    o += [T(306, 20, "capteurs : ?", 16, ORANGE, "middle", True)]
    # contacts du brûleur
    o += [L(240, 160, 420, 160, NAVY, 2.6), T(250, 152, "X1 : marche", 14.5), L(240, 188, 420, 188, NAVY, 2.6), T(250, 181, "X2 : défaut", 14.5), fleche(432, 160, 1, 0, NAVY, 11), fleche(432, 188, 1, 0, NAVY, 11)]
    o += [P("M352 42H400V108H420", BLEU, 2.4), fleche(432, 108, 1, 0, BLEU, 11), T(410, 60, "4-20 mA", 14.5, BLEU, "start", True)]
    # les sécurités : on n'y touche pas
    o += [R(30, 250, 366, 62, ROUGE, "#fdeeec", 2.4, 7), P("M50 268l22 26M72 268l-22 26", ROUGE, 5), T(90, 276, "S1 – S2 et B1 : les sécurités du brûleur.", 15, ROUGE, "start", True), T(90, 298, "On les relève, on n'y touche jamais.", 15)]
    # l'armoire
    o += [bloc(432, 84, 200, 138, "Nouvelle armoire", ["automate : ?", "alimentation 24 V : ?", "alarme sur place : ?", "enveloppe : ?"], neuf=True), T(532, 246, "salle de brassage,", 15, TEXTE, "middle"), T(532, 266, "lavée au jet", 15, TEXTE, "middle"), ic("sirene", 662, 58)]
    # le bureau
    o += [L(632, 153, 760, 153, NAVY, 4), fleche(774, 153, 1, 0, NAVY, 13), T(700, 140, "liaison : ?", 16, ORANGE, "middle", True), T(700, 178, "20 m", 15, NAVY, "middle")]
    o += [R(774, 104, 206, 98, NAVY, CLAIR, 2.6, 8), T(877, 130, "Bureau", 17, NAVY, "middle", True), T(877, 154, "la box a une prise", 15, TEXTE, "middle"), T(877, 175, "réseau libre", 15, TEXTE, "middle"), P("M877 202V240", ROUGE, 2.6, "none", ' stroke-dasharray="3 7"'), fleche(877, 252, 0, 1, ROUGE, 12), ic("telephone", 877, 282), T(900, 278, "le brasseur", 15), T(900, 298, "est prévenu", 15)]
    return pied(o, 332, "Alarme : plus de 92 °C, moins de 0,8 bar, défaut du brûleur")


@fig("E4-2", "Ce que tu étudies : la vis, le silo et la trappe des éleveurs")
def e42():
    o = [L(20, 306, 980, 306, GRIS, 3)]
    # la cuve de drêche, la vis inclinée et son moteur
    o += [P("M250 236h96l-14 70h-68z", NAVY, 2.6, "#f3e7d3"), T(298, 226, "drêche", 15, NAVY, "middle", True), P("M326 292L622 84", GRIS, 26), P("M326 292L622 84", "#f6f8fa", 20)]
    o += [L(340 + 26 * i, 292 - 18.2 * i, 346 + 26 * i, 276 - 18.2 * i, NAVY, 3) for i in range(11)]
    o += [L(574, 78, 592, 100, NAVY, 5), ic("moteur", 566, 58), T(452, 146, "vis : 4 kW", 16, NAVY, "middle", True), T(452, 126, "carter : ?", 16, ORANGE, "middle", True)]
    o += [R(478, 262, 128, 36, ORANGE, JAUNE, 2.4, 6, "8 6"), T(542, 285, "sectionneur : ?", 15, ORANGE, "middle", True), L(500, 262, 474, 206, NAVY, 2.6)]
    # le silo
    o += [P("M622 78h150v128l-46 42h-58l-46 -42z", NAVY, 3, CLAIR), P("M624 140h146v65l-45 41h-56l-45 -41z", "#e9d5b0", 0.5, "#e9d5b0"), L(640, 228, 640, 306, GRIS, 4), L(754, 228, 754, 306, GRIS, 4), T(697, 176, "silo", 17, NAVY, "middle", True), T(697, 198, "1,5 m³", 15, TEXTE, "middle")]
    for y, t in ((96, "très haut"), (126, "haut")):
        o += [L(772, y, 794, y, NAVY, 3), O(802, y, 8, ORANGE, JAUNE, 2.4), T(816, y + 5, t, 15)]
    o += [T(802, 72, "niveaux : ?", 16, ORANGE, "start", True)]
    o += [R(664, 250, 66, 12, ORANGE, JAUNE, 2.4, 2), T(776, 262, "trappe", 15, NAVY, "start", True)]
    # les éleveurs
    o += [ic("gardien", 872, 284), R(906, 250, 74, 48, ORANGE, JAUNE, 2.4, 6, "8 6"), T(943, 270, "accès", 15, NAVY, "middle", True), T(943, 291, "?", 17, ORANGE, "middle", True), T(872, 238, "éleveurs", 15, NAVY, "middle", True)]
    # le coffret
    o += [bloc(20, 30, 210, 128, "Nouveau coffret", ["départ de la vis : ?", "automate : ?", "arrêts d'urgence : ?"], neuf=True), L(230, 58, 528, 58, NAVY, 3), fleche(540, 58, 1, 0, NAVY, 11), T(340, 48, "15 m", 15, NAVY, "middle", True)]
    o += [T(20, 194, "Un brassin : 300 kg", 15.5, NAVY, "start", True), T(20, 216, "Trois brassins par semaine", 15), T(20, 238, "Au-delà de 48 h : ça fermente", 15)]
    return pied(o, 330, "Plus personne sur l'échelle")


@fig("E4-3", "Ce que tu étudies : la barrière et ses sécurités")
def e43():
    o = [L(20, 268, 980, 268, GRIS, 4)]
    # la barrière et sa lisse levée à moitié
    o += [R(250, 150, 52, 118, NAVY, CLAIR, 2.8, 6), O(276, 168, 9, NAVY, "#fff", 2.6), ic("moteur1", 276, 224)]
    o += [L(276, 168, 720, 168, "#ffffff", 14), P("M276 161H720V175H276z", NAVY, 2.4, "#ffffff")] + [P(f"M{310 + 80 * i} 161h40v14h-40z", ROUGE, 1, "#e35b4f") for i in range(5)]
    o += [L(720, 268, 720, 176, GRIS, 5), P("M710 176h20", GRIS, 5), T(500, 148, "lisse de 4 m, descend en 6 s", 15.5, NAVY, "middle", True)]
    o += [P("M300 181H718", ORANGE, 4, "none", ' stroke-dasharray="6 5"'), T(312, 202, "bord sensible : ?", 15.5, ORANGE, "start", True)]
    # cellule
    o += [O(312, 236, 7, ORANGE, JAUNE, 2.4), O(708, 236, 7, ORANGE, JAUNE, 2.4), P("M322 236H698", ROUGE, 1.8, "none", ' stroke-dasharray="4 7"'), T(330, 258, "cellule : ?", 15.5, ORANGE, "start", True)]
    # la voiture sur la boucle
    o += [ic("voiture", 584, 246), P("M516 282h138v14h-138z", ORANGE, 2.6, JAUNE), T(585, 318, "boucle au sol : ?", 15.5, ORANGE, "middle", True)]
    # feu
    o += [O(276, 128, 12, ORANGE, JAUNE, 2.6), L(276, 140, 276, 150, NAVY, 3), T(276, 106, "feu : ?", 15.5, ORANGE, "middle", True)]
    # coffret et accès
    o += [bloc(20, 28, 190, 112, "Nouveau coffret", ["commande du moteur : ?", "relais ou automate : ?", "enveloppe : ?"], neuf=True), P("M210 84H232V206H250", NAVY, 3)]
    o += [bloc(790, 30, 190, 88, "Accès des éleveurs", ["?", "de 5 h 30 à 20 h"], neuf=True), ic("gardien", 830, 236), ic("fourgon", 912, 240)]
    o += [T(20, 184, "Moteur monophasé 220 V,", 15), T(20, 205, "250 W, deux sens", 15), T(790, 160, "Camion : 9 m, 10 km/h", 15), T(790, 181, "Aujourd'hui : elle retombe", 15, ROUGE), T(790, 202, "seule après 30 s", 15, ROUGE)]
    return pied(o, 338, "Coupure de courant : on la lève à la main")


@fig("E4-4", "Ce que tu étudies : le poste de lissage, sans risque d'explosion")
def e44():
    # la zone dangereuse
    o = [R(300, 34, 350, 268, ROUGE, "#fff5f3", 2.6, 10, "10 7"), T(475, 24, "zone à risque d'explosion", 15.5, ROUGE, "middle", True)]
    # l'enceinte
    o += [R(350, 74, 190, 190, NAVY, "#ffffff", 3, 8), T(445, 98, "enceinte de 60 L", 15.5, NAVY, "middle", True)]
    o += [P(f"M{x} {y}c-6 -7 6 -9 0 -16", "#8b98a5", 2.2) for x, y in ((384, 158), (412, 148), (470, 150), (502, 160))]
    o += [R(420, 128, 48, 36, NAVY, "#e6d6f2", 2.4, 4), L(366, 168, 524, 168, GRIS, 3, "6 4"), T(445, 186, "pièce sur une grille", 14, TEXTE, "middle")]
    o += [P("M366 204h158v40h-158z", BLEU, 2.4, "#d9ecfa"), T(445, 229, "bain d'eau, 50 °C", 15, BLEU, "middle", True)]
    # chauffage extérieur
    o += [bloc(60, 186, 190, 76, "Chauffage", ["?"], neuf=True), L(250, 214, 354, 214, ROUGE, 4), fleche(366, 214, 1, 0, ROUGE, 12), L(366, 236, 262, 236, BLEU, 4), fleche(250, 236, -1, 0, BLEU, 12), T(155, 284, "hors de la zone : rien", 14.5, TEXTE, "middle"), T(155, 303, "d'électrique dans les vapeurs", 14.5, TEXTE, "middle")]
    # porte
    o += [R(530, 118, 20, 52, ORANGE, JAUNE, 2.4, 3), T(558, 140, "contact de", 14.5, ORANGE, "start", True), T(558, 158, "porte : ?", 14.5, ORANGE, "start", True)]
    # extraction en bas
    o += [L(540, 250, 696, 250, GRIS, 14), L(540, 250, 696, 250, "#f6f8fa", 8), ic("ventilateur", 722, 250), T(722, 296, "extraction : ?", 15.5, ORANGE, "middle", True), L(748, 250, 800, 250, GRIS, 14), L(748, 250, 800, 250, "#f6f8fa", 8), fleche(818, 250, 1, 0, GRIS, 15), T(826, 255, "dehors", 15)]
    # détecteur
    o += [O(682, 116, 17, ORANGE, JAUNE, 2.6), T(682, 122, "gaz", 13, NAVY, "middle", True), T(706, 112, "détecteur de", 15.5, ORANGE, "start", True), T(706, 131, "vapeurs : ?", 15.5, ORANGE, "start", True)]
    # coffret et armoire
    o += [bloc(60, 44, 190, 92, "Coffret", ["commande du cycle : ?", "protection : ?"], neuf=True), P("M250 90H350", NAVY, 2.6, "none", ' stroke-dasharray="7 5"')]
    o += [bloc(820, 78, 160, 92, "Rangement", ["de l'acétone :", "?"], neuf=True)]
    return pied(o, 322, "Un cycle : 30 mL d'acétone en 20 minutes")


@fig("E5-1", "Ce que tu étudies : l'aération, son variateur et son secours")
def e51():
    o = [bloc(20, 100, 176, 104, "Nouveau coffret", ["différentiel : ?", "enveloppe : ?"], neuf=True)]
    # S1 avec variateur
    o += [P("M196 128H236V72H262", NAVY, 3.4), fleche(274, 72, 1, 0, NAVY, 12), bloc(274, 34, 150, 76, "Variateur", ["?"], neuf=True), L(424, 72, 540, 72, NAVY, 4), fleche(552, 72, 1, 0, NAVY, 12), T(486, 60, "câble : ?", 15.5, ORANGE, "middle", True), T(486, 94, "8 m", 15, NAVY, "middle"), ic("ventilateur", 580, 72), T(580, 122, "S1 : 7,5 kW", 15.5, NAVY, "middle", True)]
    # S2 en direct
    o += [P("M196 180H236V232H262", NAVY, 3.4), fleche(274, 232, 1, 0, NAVY, 12), bloc(274, 194, 150, 76, "Secours : ?", ["démarre tout seul"], neuf=True), L(424, 232, 540, 232, NAVY, 4), fleche(552, 232, 1, 0, NAVY, 12), ic("ventilateur", 580, 232), T(580, 282, "S2 : 7,5 kW", 15.5, NAVY, "middle", True)]
    # collecteur et bassins
    o += [P("M606 72H662V152M606 232H662V152M662 152H712", BLEU, 7), P("M712 152V214M712 152H950V214M791 152V214M870 152V214", BLEU, 5)]
    o += [P("M690 196v66h284v-66", NAVY, 3, "#d9ecfa"), T(832, 292, "six bassins, diffuseurs à 1,5 m de fond", 15, TEXTE, "middle")]
    o += ["".join(O(x + dx, 244 - dy, 3, BLEU, "#ffffff", 1.6) for dx, dy in ((-9, 0), (0, 10), (9, 2), (-4, 22), (6, 26))) for x in (712, 791, 870, 950)]
    o += [T(690, 100, "Besoin : 200 m³/h", 16, NAVY, "start", True), T(690, 122, "Aujourd'hui : 300 m³/h, tout le temps", 15)]
    # alerte
    o += [ic("telephone", 48, 262), T(72, 258, "alerte : ?", 15.5, ORANGE, "start", True), T(72, 278, "personne la nuit", 14.5), T(20, 50, "Local : 41 °C,", 15), T(20, 71, "air salé", 15)]
    return pied(o, 312, "Une heure sans air, et on perd des crevettes")


@fig("E5-2", "Ce que tu étudies : la pompe qui s'arrête au bon volume")
def e52():
    o = [bloc(20, 30, 160, 84, "Local technique", ["Ik3 max : 4 kA", "RA = 30 Ω"])]
    o += [L(180, 72, 372, 72, NAVY, 5, "14 8"), fleche(386, 72, 1, 0, NAVY, 13), T(280, 58, "câble : ?", 16, ORANGE, "middle", True), T(280, 97, "60 m, fourreau enterré", 15, NAVY, "middle")]
    o += [bloc(386, 22, 196, 118, "Nouveau coffret", ["protection de la pompe : ?", "comptage du volume : ?", "marche à sec : ?"], neuf=True)]
    # le lagon, la pompe
    o += [P("M20 236c14 -9 26 -9 40 0s26 9 40 0s26 -9 40 0s26 9 40 0v66H20z", BLEU, 2.6, "#d9ecfa"), T(70, 284, "lagon", 16, BLEU, "middle", True), P("M150 276v-16h16v16", NAVY, 2.4, "#fff"), T(188, 268, "crépine", 14.5, TEXTE), P("M158 260V206H284", BLEU, 7)]
    o += [ic("pompe", 312, 206), T(312, 254, "4 kW, 30 m³/h", 15.5, NAVY, "middle", True), P("M312 180V160H440V140", NAVY, 3)]
    # le compteur
    o += [P("M338 206H470", BLEU, 7), O(500, 206, 28, NAVY, "#fff", 2.8), T(500, 204, "m³", 15, NAVY, "middle", True), T(500, 220, "0 0 0", 12, NAVY, "middle"), T(500, 254, "compteur :", 15, NAVY, "middle", True), T(500, 274, "1 impulsion pour 100 L", 15, TEXTE, "middle"), P("M500 178V150", ROUGE, 2.6, "none", ' stroke-dasharray="4 6"'), fleche(500, 141, 0, -1, ROUGE, 11), P("M528 206H640", BLEU, 7)]
    # les bassins
    o += [P("M640 206H912", BLEU, 7)]
    for i, x in enumerate((690, 800, 910)):
        o += [L(x, 206, x, 232, BLEU, 5), P(f"M{x - 44} 232v58h88v-58", NAVY, 2.8, "#d9ecfa"), O(x + 24, 244, 7, ORANGE, JAUNE, 2.4), T(x - 8, 276, ("n° 1", "n° 2", "… n° 6")[i], 15, NAVY, "middle", True)]
    o += [T(676, 178, "six bassins, un flotteur dans chacun : ?", 15.5, ORANGE, "start", True)]
    o += [T(620, 48, "Un jour normal : 60 m³.", 16, NAVY, "start", True), T(620, 71, "Le technicien règle le volume,", 15), T(620, 92, "appuie sur marche, et s'en va.", 15), ic("telephone", 634, 134), T(660, 130, "un problème ? un message", 15)]
    return pied(o, 318, "Au bord du lagon : air salé")
