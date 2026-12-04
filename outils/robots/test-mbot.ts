// Tester le mBot : appuie sur le bouton de la carte (le bouton A) pour passer au test suivant ; le mBot bipe le
// numéro du test (il n'a pas d'écran). 1 moteurs, 2 phares, 3 distance, 4 capteurs de sol, 5 télécommande,
// 6 capteur de lumière (un bip sans arrêt, grave dans le noir, aigu à la lumière)
function bips (nombre: number) {
    for (let index = 0; index < nombre; index++) {
        music.play(music.tonePlayable(880, music.beat(BeatFraction.Eighth)), music.PlaybackMode.UntilDone)
        basic.pause(200)
    }
}
function tester_moteurs () {
    robot.phares(CouleurPhares.Blanc)
    robot.avancer(50)
    basic.pause(1000)
    robot.arreter()
    robot.phares(CouleurPhares.Rouge)
    robot.reculer(50)
    basic.pause(1000)
    robot.arreter()
    robot.phares(CouleurPhares.Eteints)
    robot.phare(CoteRobot.Gauche, CouleurPhares.Jaune)
    robot.tourner(CoteRobot.Gauche, 50)
    basic.pause(600)
    robot.arreter()
    robot.phares(CouleurPhares.Eteints)
    robot.phare(CoteRobot.Droite, CouleurPhares.Jaune)
    robot.tourner(CoteRobot.Droite, 50)
    basic.pause(600)
    robot.arreter()
    robot.phares(CouleurPhares.Eteints)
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
}
input.onButtonPressed(Button.A, function () {
    appui = true
})
robot.surToucheQuelconque(function () {
    if (test == 5) {
        robot.phares(CouleurPhares.Bleu)
        music.play(music.tonePlayable(660, music.beat(BeatFraction.Quarter)), music.PlaybackMode.UntilDone)
        robot.phares(CouleurPhares.Eteints)
    }
})
let appui = false
let test = 0
robot.arreter()
robot.phares(CouleurPhares.Vert)
music.play(music.tonePlayable(523, music.beat(BeatFraction.Quarter)), music.PlaybackMode.UntilDone)
robot.phares(CouleurPhares.Eteints)
basic.forever(function () {
    if (appui || input.buttonIsPressed(Button.A)) {
        robot.arreter()
        robot.phares(CouleurPhares.Eteints)
        test += 1
        if (test > 6) {
            test = 1
        }
        while (input.buttonIsPressed(Button.A)) {
            basic.pause(20)
        }
        bips(test)
        basic.pause(300)
        appui = false
        if (test == 1) {
            tester_moteurs()
        }
        if (test == 2) {
            tester_phares()
        }
    }
    if (test == 3) {
        if (robot.distance() < 10) {
            robot.phares(CouleurPhares.Rouge)
        } else if (robot.distance() < 30) {
            robot.phares(CouleurPhares.Jaune)
        } else {
            robot.phares(CouleurPhares.Vert)
        }
    }
    if (test == 4) {
        if (robot.ligne(CoteRobot.Gauche)) {
            robot.phare(CoteRobot.Gauche, CouleurPhares.Vert)
        } else {
            robot.phare(CoteRobot.Gauche, CouleurPhares.Rouge)
        }
        if (robot.ligne(CoteRobot.Droite)) {
            robot.phare(CoteRobot.Droite, CouleurPhares.Vert)
        } else {
            robot.phare(CoteRobot.Droite, CouleurPhares.Rouge)
        }
    }
    if (test == 6) {
        music.play(music.tonePlayable(200 + robot.luminosite(), music.beat(BeatFraction.Sixteenth)), music.PlaybackMode.UntilDone)
        basic.pause(150)
    }
    basic.pause(50)
})
