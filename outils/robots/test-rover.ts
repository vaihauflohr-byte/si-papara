// Tester le Rover : il n'a pas de bouton ; il fait les tests tout seul, une fois, dès qu'on l'allume (interrupteur
// sur ON). La lumière clignote 3 fois (le temps de le poser par terre), puis il avance, recule, tourne à gauche,
// tourne à droite, et rallume la lumière. Pour recommencer : interrupteur sur OFF puis ON.
for (let index = 0; index < 3; index++) {
    robot.allumerLumiere()
    basic.pause(500)
    robot.eteindreLumiere()
    basic.pause(500)
}
robot.avancer(60)
basic.pause(1000)
robot.arreter()
basic.pause(500)
robot.reculer(60)
basic.pause(1000)
robot.arreter()
basic.pause(500)
robot.tourner(CoteRobot.Gauche, 60)
basic.pause(800)
robot.arreter()
basic.pause(500)
robot.tourner(CoteRobot.Droite, 60)
basic.pause(800)
robot.arreter()
robot.allumerLumiere()
