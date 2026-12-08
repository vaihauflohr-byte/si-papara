// Tester le robot : appuie sur A pour passer au test suivant (le numéro du test s'affiche)
// A est lu de deux façons : l'évènement (un appui très court, ou dans le simulateur) et « bouton A est pressé »
// (sur le Keyestudio, quand le capteur d'obstacle droit voit quelque chose, la micro:bit croit B pressé : l'évènement A ne vient plus)
// 1 moteurs, 2 phares, 3 distance, 4 sol à gauche, 5 sol à droite, 6 les 4 lumières du dessous, 7 buzzer,
// 8 télécommande, 9 servomoteurs (prises S1 et S2)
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
    basic.showIcon(IconNames.Yes)
}
function tester_phares () {
    robot.phares(CouleurPhares.Rouge)
    basic.pause(700)
    robot.phares(CouleurPhares.Vert)
    basic.pause(700)
    robot.phares(CouleurPhares.Bleu)
    basic.pause(700)
    robot.phares(CouleurPhares.Blanc)
    basic.pause(700)
    robot.phares(CouleurPhares.Eteints)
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
function tester_servomoteurs () {
    robot.servo(ServoMaqueen.S1, 0)
    robot.servo(ServoMaqueen.S2, 0)
    basic.pause(1000)
    robot.servo(ServoMaqueen.S1, 180)
    robot.servo(ServoMaqueen.S2, 180)
    basic.pause(1000)
    robot.servo(ServoMaqueen.S1, 90)
    robot.servo(ServoMaqueen.S2, 90)
    basic.pause(500)
    basic.showIcon(IconNames.Yes)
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
        if (test > 9) {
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
        if (test == 6) {
            tester_lumieres()
        }
        if (test == 7) {
            tester_buzzer()
        }
        if (test == 9) {
            tester_servomoteurs()
        }
    }
    if (test == 3) {
        led.plotBarGraph(robot.distance(), 40)
    }
    if (test == 4) {
        montrer(robot.ligne(CoteRobot.Gauche))
    }
    if (test == 5) {
        montrer(robot.ligne(CoteRobot.Droite))
    }
    basic.pause(50)
})
