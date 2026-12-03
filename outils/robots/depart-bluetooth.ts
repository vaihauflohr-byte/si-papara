telephone.surConnexion(function () {
    basic.showIcon(IconNames.Yes)
})
telephone.surDeconnexion(function () {
    basic.showIcon(IconNames.No)
})
telephone.surBouton(BoutonTelephone.A, function () {
    robot.phares(CouleurPhares.Vert)
})
telephone.surBouton(BoutonTelephone.B, function () {
    robot.phares(CouleurPhares.Eteints)
})
robot.arreter()
telephone.piloterAvecJoystick()
telephone.montrerNom()
basic.forever(function () {
    telephone.montrer("distance", robot.distance())
    basic.pause(500)
})
