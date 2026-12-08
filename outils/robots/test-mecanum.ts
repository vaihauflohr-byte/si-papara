// Tester le robot : appuie sur A pour passer au test suivant (le numéro du test s'affiche)
// A est lu de deux façons : l'évènement (un appui très court, ou dans le simulateur) et « bouton A est pressé »
// 1 moteurs (avancer, reculer, tourner, glisser), 2 phares, 3 distance, 4 sol à gauche, 5 sol au milieu, 6 sol à droite,
// 7 buzzer, 8 télécommande, 9 servomoteur, 10 les 4 lumières du dessous (en dernier : elles éteignent l'écran pour de bon)
function tester_moteurs () {
    basic.showArrow(ArrowNames.North)
    robot.avancer(50)
    basic.pause(1000)
    robot.arreter()
    basic.showArrow(ArrowNames.South)
    robot.reculer(50)
    basic.pause(1000)
    robot.arreter()
    basic.showString("G")
    robot.tourner(CoteRobot.Gauche, 50)
    basic.pause(600)
    robot.arreter()
    basic.showString("D")
    robot.tourner(CoteRobot.Droite, 50)
    basic.pause(600)
    robot.arreter()
    basic.showArrow(ArrowNames.West)
    robot.glisser(CoteRobot.Gauche, 60)
    basic.pause(1000)
    robot.arreter()
    basic.showArrow(ArrowNames.East)
    robot.glisser(CoteRobot.Droite, 60)
    basic.pause(1000)
    robot.arreter()
    basic.showIcon(IconNames.Yes)
}
function tester_phares () {
    robot.phares(CouleurPhares.Blanc)
    basic.pause(1500)
    robot.phares(CouleurPhares.Eteints)
    basic.showString("G")
    robot.phare(CoteRobot.Gauche, CouleurPhares.Blanc)
    basic.pause(1000)
    robot.phares(CouleurPhares.Eteints)
    basic.showString("D")
    robot.phare(CoteRobot.Droite, CouleurPhares.Blanc)
    basic.pause(1000)
    robot.phares(CouleurPhares.Eteints)
    basic.showIcon(IconNames.Yes)
}
function tester_buzzer () {
    basic.showIcon(IconNames.EighthNote)
    music.play(music.tonePlayable(262, music.beat(BeatFraction.Eighth)), music.PlaybackMode.UntilDone)
    music.play(music.tonePlayable(330, music.beat(BeatFraction.Eighth)), music.PlaybackMode.UntilDone)
    music.play(music.tonePlayable(392, music.beat(BeatFraction.Eighth)), music.PlaybackMode.UntilDone)
    music.play(music.tonePlayable(523, music.beat(BeatFraction.Eighth)), music.PlaybackMode.UntilDone)
    basic.showIcon(IconNames.Yes)
}
function tester_servomoteur () {
    robot.servo(0)
    basic.pause(1000)
    robot.servo(180)
    basic.pause(1000)
    robot.servo(90)
    basic.pause(500)
    basic.showIcon(IconNames.Yes)
}
function tester_lumieres () {
    robot.arcEnCiel()
    basic.pause(1500)
    robot.lumieresCouleur(CouleurPhares.Rouge)
    basic.pause(700)
    robot.lumieresCouleur(CouleurPhares.Vert)
    basic.pause(700)
    robot.lumieresCouleur(CouleurPhares.Bleu)
    basic.pause(700)
    robot.eteindreLumieres()
}
function montrer (oui: boolean) {
    if (oui && affiche != 1) {
        basic.showIcon(IconNames.Yes)
        affiche = 1
    }
    if (!(oui) && affiche != 0) {
        basic.showIcon(IconNames.No)
        affiche = 0
    }
}
let appui = false
let affiche = 0
let test = 0
robot.arreter()
robot.phares(CouleurPhares.Eteints)
basic.showIcon(IconNames.Happy)
input.onButtonPressed(Button.A, function () {
    appui = true
})
robot.surToucheQuelconque(function () {
    if (test == 8) {
        basic.showNumber(robot.codeTouche())
    }
})
basic.forever(function () {
    if (appui || input.buttonIsPressed(Button.A)) {
        robot.arreter()
        robot.phares(CouleurPhares.Eteints)
        test += 1
        if (test > 10) {
            test = 1
        }
        basic.showNumber(test)
        while (input.buttonIsPressed(Button.A)) {
            basic.pause(20)
        }
        basic.pause(100)
        appui = false
        affiche = -1
        if (test == 1) {
            tester_moteurs()
        }
        if (test == 2) {
            tester_phares()
        }
        if (test == 7) {
            tester_buzzer()
        }
        if (test == 9) {
            tester_servomoteur()
        }
        if (test == 10) {
            tester_lumieres()
        }
    }
    if (test == 3) {
        if (robot.capteurDistanceRepond()) {
            led.plotBarGraph(robot.distance(), 40)
            affiche = -1
        } else {
            montrer(false)
        }
    }
    if (test == 4) {
        montrer(robot.ligne(CoteRobot.Gauche))
    }
    if (test == 5) {
        montrer(robot.ligneMilieu())
    }
    if (test == 6) {
        montrer(robot.ligne(CoteRobot.Droite))
    }
    basic.pause(50)
})
