# Robot sumo en 5 missions

### @diffs true

## Bienvenue ! @showdialog

Tu vas programmer ton robot pour le concours de **sumo** : il devra rester sur le tatami et pousser l'adversaire dehors.

Le programme se construit en **5 missions**. À la fin de chaque mission, tu le testes sur le robot.

<!-- robots: keyestudio, maqueen, mecanum -->
**Pour envoyer ton programme :** branche la micro:bit avec le câble USB, puis clique sur ``|Télécharger|``.

**Le simulateur :** à gauche, sous la micro:bit, un **robot dessiné** fait ce que dit ton programme. Regarde s'il avance avant de l'envoyer au vrai robot.

<!-- /robots -->
<!-- robots: mecanum -->
**Tes roues Mecanum :** ton robot sait aussi **glisser sur le côté**, sans tourner (bloc ``||robot:glisser à gauche||``). Le robot dessiné, lui, ne sait pas glisser : il reste sur place.

<!-- /robots -->
<!-- robots: mbot -->
**Pour envoyer ton programme :** branche le mBot à l'ordinateur avec son câble USB, puis clique sur ``|Télécharger|`` : la page l'envoie au robot (avec Chrome ou Edge).

**Le simulateur :** à gauche, une micro:bit dessinée remplace la carte du mBot : son bouton **A**, c'est le bouton de la carte. En dessous, un **robot dessiné** fait ce que dit ton programme. Regarde s'il avance avant de l'envoyer au vrai robot.

**Le mBot n'a pas d'écran** : il te parle avec ses deux phares et son buzzer.

<!-- /robots -->
<!-- robots: keyestudio -->
**N'utilise jamais le bouton B** : il est branché sur le capteur d'obstacle droit du robot.
<!-- /robots -->

## Mission 1 : démarrer avec le bouton A @showdialog

Le robot doit **attendre** qu'on appuie sur le bouton A, **avancer 1 seconde**, puis **s'arrêter**.

<!-- robots: mbot -->
Sur le mBot, le bouton A est le **bouton de la carte** (pas le bouton « reset »).

<!-- /robots -->
## Mission 1 - Le robot reste arrêté

Au démarrage, le robot ne doit pas bouger.

- Dans la catégorie ``||robot:Robot||``, prends ``||robot:arrêter le robot||`` et place-le dans ``||basic:au démarrage||``.

```blocks
robot.arreter()
```

## Mission 1 - Surveiller le bouton A

- Place un bloc ``||logic:si alors||`` dans ``||basic:toujours||``.
- Mets ``||input:bouton A est pressé||`` dans le ``||logic:si||``.

```blocks
robot.arreter()
basic.forever(function () {
    if (input.buttonIsPressed(Button.A)) {
    }
})
```

## Mission 1 - Avancer 1 seconde

- Dans le ``||logic:si||``, empile ``||robot:avancer vitesse 50 %||``, ``||basic:pause 1000 ms||`` et ``||robot:arrêter le robot||``.
- **Teste dans le simulateur :** clique sur le bouton A de la micro:bit dessinée, à gauche. Juste en dessous, le robot dessiné avance 1 seconde puis s'arrête.
<!-- robots: keyestudio, maqueen, mecanum -->
- **Teste sur le robot :** clique sur ``|Télécharger|``, pose le robot par terre, mets l'interrupteur sur ON et appuie sur A. Il avance 1 seconde puis s'arrête.
- La micro:bit affiche ✘ puis le **nom d'un robot** ? Ton programme est fait pour un autre robot : ouvre la page de ce robot. ✘ puis **ON ?** : interrupteur sur ON, batteries chargées.
<!-- /robots -->
<!-- robots: mbot -->
- **Teste sur le robot :** clique sur ``|Télécharger|`` et attends « C'est dans le robot ». Débranche le câble, pose le robot par terre, mets l'interrupteur sur ON et appuie sur le bouton de la carte. Il avance 1 seconde puis s'arrête.
<!-- /robots -->
- **Défi :** mesure la distance parcourue en 1 seconde. Quelle est la vitesse du robot, en cm/s ?

```blocks
robot.arreter()
basic.forever(function () {
    if (input.buttonIsPressed(Button.A)) {
        robot.avancer(50)
        basic.pause(1000)
        robot.arreter()
    }
})
```

## Mission 1 - Aller tout droit

Ton robot tourne un peu en avançant ? Ses deux moteurs ne vont jamais tout à fait à la même vitesse : on le règle.

- Dans ``||basic:au démarrage||``, au-dessus de ``||robot:arrêter le robot||``, ajoute ``||robot:régler la roue gauche à 100 %||`` et ``||robot:régler la roue droite à 100 %||``.
- Le robot tourne vers la **droite** ? Sa roue **gauche** va trop vite : baisse-la (95 %, puis 90 %…). Il tourne vers la **gauche** ? Baisse la roue **droite**.
- Télécharge et recommence jusqu'à ce qu'il aille **tout droit** (pour mieux voir, mets la pause à 3000 ms le temps du réglage). Le réglage vaut pour tout le programme : avancer, reculer, tourner.
- Chaque robot a ses moteurs : si tu changes de robot, refais le réglage.

```blocks
robot.reglerRoueGauche(100)
robot.reglerRoueDroite(100)
robot.arreter()
basic.forever(function () {
    if (input.buttonIsPressed(Button.A)) {
        robot.avancer(50)
        basic.pause(1000)
        robot.arreter()
    }
})
```

## Mission 2 : rester sur le tatami @showdialog

Sous l'avant du robot, deux **capteurs de sol** regardent le tatami : ils voient le **noir** du milieu ou le **blanc** du bord.
<!-- robots: mecanum -->
(Le Mecanum V2.0 en a trois : on se sert de ceux de gauche et de droite ; celui du milieu sert à suivre une ligne.)
<!-- /robots -->

Quand un capteur voit du blanc, le robot est au bord : il doit **reculer**, puis **faire demi-tour**.

## Mission 2 - Retenir que le robot est lancé

Après l'appui sur A, le robot doit rouler sans s'arrêter. On le retient dans une **variable**.

- Dans ``||variables:Variables||``, clique sur **Créer une variable** et appelle-la **enMarche**.
- Dans ``||basic:au démarrage||``, ajoute ``||variables:définir enMarche à||`` ``||logic:faux||``.
- Vide le ``||logic:si||`` du bouton A et mets à la place ``||variables:définir enMarche à||`` ``||logic:vrai||``.

```blocks
let enMarche = false
robot.reglerRoueGauche(100)
robot.reglerRoueDroite(100)
robot.arreter()
basic.forever(function () {
    if (input.buttonIsPressed(Button.A)) {
        enMarche = true
    }
})
```

## Mission 2 - Avancer ou faire demi-tour

- Sous le premier ``||logic:si||``, ajoute un deuxième ``||logic:si||`` avec ``||variables:enMarche||``.
- Dedans, place un ``||logic:si sinon||`` : **si** ``||robot:sol blanc à gauche||`` ``||logic:ou||`` ``||robot:sol blanc à droite||``, le robot recule 300 ms puis tourne 400 ms ; **sinon**, il avance à 40 %.
<!-- robots: keyestudio, maqueen, mecanum -->
- **Teste sur le tatami :** le robot doit rebondir sur le bord blanc sans sortir. Pour l'arrêter, appuie sur le bouton au dos de la micro:bit.
<!-- /robots -->
<!-- robots: mbot -->
- **Teste sur le tatami :** le robot doit rebondir sur le bord blanc sans sortir. Pour l'arrêter, mets l'interrupteur sur OFF.
<!-- /robots -->
- **Sans robot ?** Clique sur **tatami**, en haut de la page : ton programme roule sur un tatami dessiné, noir avec un bord blanc. Clique sur ▶, puis sur **A**. (Dans le simulateur de MakeCode, à gauche, le tapis est clair : pour les capteurs de sol, c'est du blanc, et le robot recule et tourne sans arrêt.)

```blocks
let enMarche = false
robot.reglerRoueGauche(100)
robot.reglerRoueDroite(100)
robot.arreter()
basic.forever(function () {
    if (input.buttonIsPressed(Button.A)) {
        enMarche = true
    }
    if (enMarche) {
        if (robot.solBlanc(CoteRobot.Gauche) || robot.solBlanc(CoteRobot.Droite)) {
            robot.reculer(80)
            basic.pause(300)
            robot.tourner(CoteRobot.Droite, 60)
            basic.pause(400)
        } else {
            robot.avancer(40)
        }
    }
})
```

## Mission 3 : trouver l'adversaire @showdialog

Les deux « yeux » à l'avant du robot forment un **capteur à ultrasons** : il mesure la **distance** jusqu'à ce qui est devant, en cm.

Si l'adversaire est à moins de 50 cm, le robot **fonce** sur lui. Sinon, il **tourne sur place** pour le chercher.

## Mission 3 - Chercher et charger

- Clique sur le **+** du ``||logic:si||`` qui teste le sol blanc pour ajouter un **sinon si**.
- Dans le **sinon si** : ``||robot:distance devant (cm)||`` **< 50** → ``||robot:avancer vitesse 100 %||``.
- Dans le **sinon** : remplace « avancer 40 % » par ``||robot:tourner à droite vitesse 40 %||``.
- **Teste :** pose une boîte sur le tatami, c'est l'adversaire. Le robot doit la trouver, la pousser dehors et rester sur le tatami.
- **Sans robot ?** Clique sur **tatami**, en haut de la page : un adversaire rouge attend ton robot. Tu peux déplacer les robots avec la souris, et faire bouger l'adversaire.

```blocks
let enMarche = false
robot.reglerRoueGauche(100)
robot.reglerRoueDroite(100)
robot.arreter()
basic.forever(function () {
    if (input.buttonIsPressed(Button.A)) {
        enMarche = true
    }
    if (enMarche) {
        if (robot.solBlanc(CoteRobot.Gauche) || robot.solBlanc(CoteRobot.Droite)) {
            robot.reculer(80)
            basic.pause(300)
            robot.tourner(CoteRobot.Droite, 60)
            basic.pause(400)
        } else if (robot.distance() < 50) {
            robot.avancer(100)
        } else {
            robot.tourner(CoteRobot.Droite, 40)
        }
    }
})
```

<!-- robots: keyestudio, maqueen, mecanum -->
## Mission 4 : le départ du match @showdialog

Au sumo, le robot doit **attendre 5 secondes** après le départ avant de bouger.

On va afficher un compte à rebours **5, 4, 3, 2, 1** sur la micro:bit.

## Mission 4 - Le compte à rebours

Dans le ``||logic:si||`` du bouton A, **avant** ``||variables:définir enMarche à vrai||`` :

- ajoute ``||robot:arrêter le robot||`` ;
- ajoute ``||loops:pour index de 0 à 4||`` avec dedans ``||basic:afficher nombre||`` **5 − index** (bloc ``||math:−||``) et ``||basic:pause 250 ms||`` ;
- puis ``||basic:effacer l'écran||``.

Chaque chiffre reste affiché 0,75 s : avec la pause de 0,25 s, ça fait bien 1 s par chiffre.

- **Teste :** appuie sur A, le robot attend la fin du compte à rebours avant de bouger.

```blocks
let enMarche = false
robot.reglerRoueGauche(100)
robot.reglerRoueDroite(100)
robot.arreter()
basic.forever(function () {
    if (input.buttonIsPressed(Button.A)) {
        robot.arreter()
        for (let index = 0; index <= 4; index++) {
            basic.showNumber(5 - index)
            basic.pause(250)
        }
        basic.clearScreen()
        enMarche = true
    }
    if (enMarche) {
        if (robot.solBlanc(CoteRobot.Gauche) || robot.solBlanc(CoteRobot.Droite)) {
            robot.reculer(80)
            basic.pause(300)
            robot.tourner(CoteRobot.Droite, 60)
            basic.pause(400)
        } else if (robot.distance() < 50) {
            robot.avancer(100)
        } else {
            robot.tourner(CoteRobot.Droite, 40)
        }
    }
})
```

<!-- /robots -->
<!-- robots: mbot -->
## Mission 4 : le départ du match @showdialog

Au sumo, le robot doit **attendre 5 secondes** après le départ avant de bouger.

Le mBot n'a pas d'écran : il compte avec ses **phares**, qui clignotent **5 fois** en rouge.

## Mission 4 - Le compte à rebours

Dans le ``||logic:si||`` du bouton A, **avant** ``||variables:définir enMarche à vrai||`` :

- ajoute ``||robot:arrêter le robot||`` ;
- ajoute ``||loops:répéter 5 fois||`` avec dedans ``||robot:phares rouge||``, ``||basic:pause 500 ms||``, ``||robot:phares éteints||`` et encore ``||basic:pause 500 ms||``.

Chaque clignotement dure 0,5 s allumé + 0,5 s éteint : ça fait bien 1 s par clignotement.

- **Teste :** appuie sur le bouton de la carte, le robot attend la fin des 5 clignotements avant de bouger.

```blocks
let enMarche = false
robot.reglerRoueGauche(100)
robot.reglerRoueDroite(100)
robot.arreter()
basic.forever(function () {
    if (input.buttonIsPressed(Button.A)) {
        robot.arreter()
        for (let index = 0; index < 5; index++) {
            robot.phares(CouleurPhares.Rouge)
            basic.pause(500)
            robot.phares(CouleurPhares.Eteints)
            basic.pause(500)
        }
        enMarche = true
    }
    if (enMarche) {
        if (robot.solBlanc(CoteRobot.Gauche) || robot.solBlanc(CoteRobot.Droite)) {
            robot.reculer(80)
            basic.pause(300)
            robot.tourner(CoteRobot.Droite, 60)
            basic.pause(400)
        } else if (robot.distance() < 50) {
            robot.avancer(100)
        } else {
            robot.tourner(CoteRobot.Droite, 40)
        }
    }
})
```

## Mission 5 : voir ce que pense le robot @showdialog

Ton robot sait déjà **rester sur le tatami**, **trouver l'adversaire** et **foncer** sur lui.

Ses deux **phares** vont montrer ce qu'il fait pendant le match.

## Mission 5 - Les phares

Ajoute un bloc ``||robot:phares||`` au début de chaque cas :

- **rouge** : bord blanc ;
- **vert** : adversaire vu à l'ultrason ;
- **bleu** : recherche.

**Défis :** change la distance 50, les vitesses et les temps de demi-tour. Fais un match contre un autre robot : qui gagne ?

```blocks
let enMarche = false
robot.reglerRoueGauche(100)
robot.reglerRoueDroite(100)
robot.arreter()
basic.forever(function () {
    if (input.buttonIsPressed(Button.A)) {
        robot.arreter()
        for (let index = 0; index < 5; index++) {
            robot.phares(CouleurPhares.Rouge)
            basic.pause(500)
            robot.phares(CouleurPhares.Eteints)
            basic.pause(500)
        }
        enMarche = true
    }
    if (enMarche) {
        if (robot.solBlanc(CoteRobot.Gauche) || robot.solBlanc(CoteRobot.Droite)) {
            robot.phares(CouleurPhares.Rouge)
            robot.reculer(80)
            basic.pause(300)
            robot.tourner(CoteRobot.Droite, 60)
            basic.pause(400)
        } else if (robot.distance() < 50) {
            robot.phares(CouleurPhares.Vert)
            robot.avancer(100)
        } else {
            robot.phares(CouleurPhares.Bleu)
            robot.tourner(CoteRobot.Droite, 40)
        }
    }
})
```

<!-- /robots -->
<!-- robots: keyestudio -->
## Mission 5 : pousser au contact @showdialog

Quand l'adversaire est **collé** au robot, l'ultrason mesure mal : il est trop près.

Les deux **capteurs d'obstacle** à l'avant (gauche et droite) prennent le relais : ils voient l'adversaire de tout près.

## Mission 5 - Les capteurs d'obstacle

- Clique encore sur le **+** du ``||logic:si||`` pour ajouter un deuxième **sinon si**.
- Dedans : ``||robot:obstacle à gauche||`` ``||logic:ou||`` ``||robot:obstacle à droite||`` → ``||robot:avancer vitesse 100 %||``.

```blocks
let enMarche = false
robot.reglerRoueGauche(100)
robot.reglerRoueDroite(100)
robot.arreter()
basic.forever(function () {
    if (input.buttonIsPressed(Button.A)) {
        robot.arreter()
        for (let index = 0; index <= 4; index++) {
            basic.showNumber(5 - index)
            basic.pause(250)
        }
        basic.clearScreen()
        enMarche = true
    }
    if (enMarche) {
        if (robot.solBlanc(CoteRobot.Gauche) || robot.solBlanc(CoteRobot.Droite)) {
            robot.reculer(80)
            basic.pause(300)
            robot.tourner(CoteRobot.Droite, 60)
            basic.pause(400)
        } else if (robot.distance() < 50) {
            robot.avancer(100)
        } else if (robot.obstacle(CoteRobot.Gauche) || robot.obstacle(CoteRobot.Droite)) {
            robot.avancer(100)
        } else {
            robot.tourner(CoteRobot.Droite, 40)
        }
    }
})
```

## Mission 5 - Voir ce que pense le robot

Ajoute un bloc ``||robot:phares||`` au début de chaque cas, pour savoir ce que fait le robot pendant le match :

- **rouge** : bord blanc ;
- **vert** : adversaire vu à l'ultrason ;
- **violet** : adversaire collé ;
- **bleu** : recherche.

**Défis :** change la distance 50, les vitesses et les temps de demi-tour. Fais un match contre un autre robot : qui gagne ?

```blocks
let enMarche = false
robot.reglerRoueGauche(100)
robot.reglerRoueDroite(100)
robot.arreter()
basic.forever(function () {
    if (input.buttonIsPressed(Button.A)) {
        robot.arreter()
        for (let index = 0; index <= 4; index++) {
            basic.showNumber(5 - index)
            basic.pause(250)
        }
        basic.clearScreen()
        enMarche = true
    }
    if (enMarche) {
        if (robot.solBlanc(CoteRobot.Gauche) || robot.solBlanc(CoteRobot.Droite)) {
            robot.phares(CouleurPhares.Rouge)
            robot.reculer(80)
            basic.pause(300)
            robot.tourner(CoteRobot.Droite, 60)
            basic.pause(400)
        } else if (robot.distance() < 50) {
            robot.phares(CouleurPhares.Vert)
            robot.avancer(100)
        } else if (robot.obstacle(CoteRobot.Gauche) || robot.obstacle(CoteRobot.Droite)) {
            robot.phares(CouleurPhares.Violet)
            robot.avancer(100)
        } else {
            robot.phares(CouleurPhares.Bleu)
            robot.tourner(CoteRobot.Droite, 40)
        }
    }
})
```

<!-- /robots -->
<!-- robots: maqueen -->
## Mission 5 : régler ton robot @showdialog

Ton robot sait déjà **rester sur le tatami**, **trouver l'adversaire** et **foncer** sur lui.

**Défis :** change la distance 50, les vitesses et les temps de demi-tour. Fais un match contre un autre robot : qui gagne ?

<!-- /robots -->
<!-- robots: mecanum -->
## Mission 5 : les roues Mecanum @showdialog

Ton robot sait déjà **rester sur le tatami**, **trouver l'adversaire** et **foncer** sur lui.

Ses **roues Mecanum** savent aussi **glisser sur le côté** (``||robot:glisser à gauche||``) et **aller en diagonale** (``||robot:diagonale avant gauche||``), sans tourner.

**Défis :** au bord blanc, essaie de glisser au lieu de tourner ; contourne l'adversaire en diagonale pour le pousser par le côté. Change aussi la distance 50, les vitesses et les temps de demi-tour. Fais un match contre un autre robot : qui gagne ?

**Ton ultrason tourne :** il est posé sur un **servomoteur**. ``||robot:servomoteur angle 90 °||`` : à 90°, il regarde devant. **Défi :** fais-le regarder d'un côté (150°), puis de l'autre (30°), en attendant 300 ms à chaque fois qu'il arrive avant de mesurer la distance, et va du côté où l'adversaire est le plus près.

```ghost
robot.glisser(CoteRobot.Gauche, 50)
robot.diagonale(DiagonaleRobot.AvantGauche, 50)
robot.servo(90)
```

<!-- /robots -->
## Prêt pour le concours ! @showdialog

Bravo, ton robot sait **rester sur le tatami**, **trouver l'adversaire** et **le pousser dehors**.

Clique sur **Terminer** : tu retrouves ton programme dans l'éditeur, avec toutes les catégories, pour continuer à l'améliorer.
