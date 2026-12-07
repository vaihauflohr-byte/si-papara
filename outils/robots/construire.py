#!/usr/bin/env python3
"""
SI Papara — page Robots : fabrique contenu/robots.js à partir des fichiers de ce dossier.

  pilote-<robot>.ts        les blocs Robot en français (le pilote du robot), un par robot ; pour le mBot, il ne sert que
                           dans MakeCode (blocs et simulateur) : la page traduit le programme pour le robot (arduino/)
  depart.ts                le programme de départ de « Programmer librement » (le même pour tous les robots)
  depart-<robot>.blocks    le même programme en blocs (fait par MakeCode : voir LISEZMOI)
  test-<robot>.ts          le programme « Tester le robot » (moteurs, phares, capteurs ; A pour passer au test suivant)
  test-<robot>.blocks      le même programme en blocs (fait par MakeCode : voir LISEZMOI)
  tuto-<nom>.md            un tutoriel MakeCode commun aux robots ; les passages propres à un robot sont entre
                           <!-- robots: keyestudio --> et <!-- /robots --> (plusieurs robots : « keyestudio, maqueen »)

Le pilote du robot est ajouté à la fin de chaque tutoriel dans un bloc ```customts (code caché : MakeCode ne lit pas
le custom.ts d'un projet quand il ouvre un tutoriel).

Lancer :  python3 outils/robots/construire.py      (depuis la racine du dépôt)
"""
import json
import os
import re

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
ROBOTS = ["keyestudio", "maqueen", "mecanum", "mbot", "rover"]
NOMS = {"keyestudio": "Robot Keyestudio", "maqueen": "Robot Maqueen", "mecanum": "Robot Mecanum", "mbot": "Robot mBot",
        "rover": "Robot Rover"}
# les tutoriels de chaque robot ; le Rover n'a pas encore de capteur : pas de sumo
TUTOS_DU_ROBOT = {"rover": []}
# les robots à micro:bit ont l'activité « Télécommande » (pilote + pilote-telecommande.ts : la radio, par le relais)
TELECOMMANDE = ["keyestudio", "maqueen", "mecanum"]
TUTOS = ["sumo"]


def lire(nom):
    with open(os.path.join(ICI, nom), encoding="utf-8") as f:
        return f.read()


def pour_le_robot(md, robot):
    """Garde les passages de ce robot, enlève ceux des autres, et les balises."""
    def remplacer(m):
        robots = [r.strip() for r in m.group(1).split(",")]
        return m.group(2) if robot in robots else ""
    md = re.sub(r"<!-- robots: ([a-z, ]+) -->\n(.*?)<!-- /robots -->\n", remplacer, md, flags=re.S)
    assert "<!-- robots" not in md and "<!-- /robots" not in md, "balise robots mal fermée"
    return md


def tutoriel(nom, robot, pilote):
    md = pour_le_robot(lire("tuto-%s.md" % nom), robot).rstrip("\n")
    assert "\n```" not in pilote, "le pilote ne doit pas contenir ``` (il fermerait le bloc customts)"
    assert not any(l.startswith("#") for l in pilote.splitlines()), "une ligne du pilote commence par # (titre d'étape)"
    return md + "\n\n```customts\n" + pilote.rstrip("\n") + "\n```\n"


def projet(robot, pilote):
    blocs = os.path.join(ICI, "depart-%s.blocks" % robot)
    pxt = {
        "name": NOMS[robot],
        "description": "Blocs Robot en français, sans extension (site SI Papara)",
        "dependencies": {"core": "*", "radio": "*", "microphone": "*"},
        "files": ["main.blocks", "main.ts", "README.md", "custom.ts"],
        "preferredEditor": "blocksprj",
    }
    return {
        "pxt.json": json.dumps(pxt, ensure_ascii=False, indent=4),
        "main.ts": lire("depart.ts"),
        "main.blocks": lire("depart-%s.blocks" % robot) if os.path.exists(blocs) else "",
        "README.md": " ",
        "custom.ts": pilote,
    }


def projet_test(robot, pilote):
    pxt = {
        "name": "Test du " + NOMS[robot][0].lower() + NOMS[robot][1:],
        "description": "Tester le robot : moteurs, phares, capteurs (site SI Papara)",
        "dependencies": {"core": "*", "radio": "*", "microphone": "*"},
        "files": ["main.blocks", "main.ts", "README.md", "custom.ts"],
        "preferredEditor": "blocksprj",
    }
    return {
        "pxt.json": json.dumps(pxt, ensure_ascii=False, indent=4),
        "main.ts": lire("test-%s.ts" % robot),
        "main.blocks": lire("test-%s.blocks" % robot),
        "README.md": " ",
        "custom.ts": pilote,
    }


def projet_telecommande(robot, pilote):
    # le téléphone passe par Internet et par la page Relais (micro:bit « relais » branchée sur l'ordinateur de la salle) :
    # le robot reçoit ses ordres par la radio (groupe 87), comme les autres projets (core, radio, microphone)
    pxt = {
        "name": NOMS[robot] + " Télécommande",
        "description": "Télécommande : le robot obéit au téléphone (page Télécommande du site, par la page Relais et la radio)",
        "dependencies": {"core": "*", "radio": "*", "microphone": "*"},
        "files": ["main.blocks", "main.ts", "README.md", "custom.ts"],
        "preferredEditor": "blocksprj",
    }
    return {
        "pxt.json": json.dumps(pxt, ensure_ascii=False, indent=4),
        "main.ts": lire("depart-telecommande.ts"),
        "main.blocks": lire("depart-telecommande-%s.blocks" % robot),
        "README.md": " ",
        "custom.ts": pilote.rstrip("\n") + "\n" + lire("pilote-telecommande.ts"),
    }


def projet_relais():
    # la micro:bit « relais » de la salle (page Relais) : programme en JavaScript seulement (rien à y changer)
    pxt = {
        "name": "Relais des télécommandes",
        "description": "La micro:bit branchée sur l'ordinateur de la salle : elle passe les ordres des téléphones aux robots par radio (site SI Papara)",
        "dependencies": {"core": "*", "radio": "*"},
        "files": ["main.ts", "README.md"],
        "preferredEditor": "tsprj",
    }
    return {"pxt.json": json.dumps(pxt, ensure_ascii=False, indent=4), "main.ts": lire("relais.ts"), "README.md": " "}


def main():
    donnees = {}
    for robot in ROBOTS:
        pilote = lire("pilote-%s.ts" % robot)
        donnees[robot] = {
            "projet": projet(robot, pilote),
            "test": projet_test(robot, pilote),
            "tutos": {t: tutoriel(t, robot, pilote) for t in TUTOS_DU_ROBOT.get(robot, TUTOS)},
        }
        if robot in TELECOMMANDE:
            donnees[robot]["telecommande"] = projet_telecommande(robot, pilote)
    js = ("/* SI Papara — page Robots (entrainements/robots.html) : projets de départ et tutoriels MakeCode.\n"
          "   GÉNÉRÉ par outils/robots/construire.py : ne pas modifier à la main (modifier les fichiers de outils/robots/). */\n"
          "window.SIP = window.SIP || {};\n"
          "SIP.ROBOTS_MK = " + json.dumps(donnees, ensure_ascii=False, indent=1) + ";\n"
          "// la micro:bit « relais » des télécommandes (page entrainements/relais.html)\n"
          "SIP.RELAIS_MK = " + json.dumps(projet_relais(), ensure_ascii=False, indent=1) + ";\n")
    sortie = os.path.join(RACINE, "contenu", "robots.js")
    with open(sortie, "w", encoding="utf-8") as f:
        f.write(js)
    print("écrit :", os.path.relpath(sortie, RACINE), "(%d ko)" % (len(js.encode("utf-8")) // 1024))


if __name__ == "__main__":
    main()
