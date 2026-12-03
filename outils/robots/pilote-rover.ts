/**
 * Blocs du robot Rover (DFRobotShop Rover V2 : robot à chenilles, carte Arduino Uno intégrée)
 * Ce fichier ne sert que dans MakeCode : il donne les blocs, et le robot dessiné du simulateur. Le Rover n'a pas de
 * micro:bit : quand l'élève clique sur Télécharger, la page Robots du site traduit son programme (main.ts) en un code
 * que comprend le programme de base du Rover (outils/robots/arduino), et l'écrit dans le robot par le câble USB.
 *
 * Le Rover (pour l'instant sans capteur) :
 *   chenilles : moteur gauche (vitesse broche 6, sens broche 8), moteur droit (vitesse broche 5, sens broche 7),
 *               par le pont en H de la carte (comme les exemples de DFRobot)
 *   lumière   : la petite lumière « L » de la carte (broche 13)
 * Pas de bouton (le programme démarre quand on allume le robot), pas de buzzer, pas d'écran, pas de télécommande.
 */

enum CoteRobot {
    //% block="gauche"
    Gauche = 0,
    //% block="droite"
    Droite = 1
}

//% color="#E67E22" weight=100 icon="" block="Robot"
//% groups="['Déplacements', 'Lumière']"
namespace robot {
    // le robot que le simulateur de robots de MakeCode dessine (le même que pour le Keyestudio)
    const SIM_PRODUIT = 0x3c767e02

    // ---------- Dans le simulateur de MakeCode : le robot dessiné sous la micro:bit ----------
    // MakeCode a un simulateur de robots (canal « robot », celui de l'extension microbit-robot de Microsoft) : il dessine
    // le robot sur un tapis. Les blocs lui envoient la vitesse des roues et la lumière (dessinée comme des phares).
    // « shim=TD_NOOP » : ces fonctions ne marchent que dans le simulateur.
    // Pas de valeur initiale ici : ce fichier peut s'exécuter après main.ts
    let simId: string
    let simGauche: number
    let simDroite: number
    let simCouleur: number

    // le premier bloc Robot lance l'échange avec le simulateur de robots (toutes les 40 ms)
    //% shim=TD_NOOP
    function simDemarrer(): void {
        if (simId) return
        simId = "sip" + Math.randomRange(0, 999999999)
        control.inBackground(function () {
            while (true) {
                simEnvoyer()
                basic.pause(40)
            }
        })
    }

    //% shim=TD_NOOP
    function simEnvoyer(): void {
        simDemarrer()
        const g = simGauche || 0
        const d = simDroite || 0
        control.simmessages.send("robot", Buffer.fromUTF8("{\"type\":\"state\",\"id\":\"" + simId + "\",\"deviceId\":"
            + control.deviceSerialNumber() + ",\"productId\":" + SIM_PRODUIT + ",\"motorSpeed\":" + Math.round((g + d) / 2)
            + ",\"motorTurnRatio\":0,\"motorLeft\":" + g + ",\"motorRight\":" + d + ",\"armAperture\":0,\"color\":"
            + (simCouleur || 0) + ",\"assists\":0,\"sensors\":0}"), false)
    }

    //% shim=TD_NOOP
    function simRoue(cote: CoteRobot, vitesse: number): void {
        if (cote == CoteRobot.Droite) simDroite = vitesse
        else simGauche = vitesse
        simEnvoyer()
    }

    //% shim=TD_NOOP
    function simPhares(couleur: number): void {
        simCouleur = couleur
        simEnvoyer()
    }

    // ---------- Déplacements ----------

    /**
     * Fait tourner une roue. Vitesse négative = marche arrière.
     * @param cote roue à commander
     * @param vitesse de -100 à 100 %, eg: 50
     */
    //% blockId=rover_moteur block="roue $cote vitesse $vitesse \\%"
    //% vitesse.min=-100 vitesse.max=100 vitesse.defl=50
    //% group="Déplacements" weight=60
    export function moteur(cote: CoteRobot, vitesse: number): void {
        simRoue(cote, Math.constrain(Math.round(vitesse), -100, 100))
    }

    /**
     * Commande les deux roues en même temps. Vitesse négative = marche arrière.
     * @param gauche vitesse de la roue gauche en %, eg: 50
     * @param droite vitesse de la roue droite en %, eg: 50
     */
    //% blockId=rover_roues block="roues gauche $gauche \\% droite $droite \\%"
    //% gauche.min=-100 gauche.max=100 gauche.defl=50
    //% droite.min=-100 droite.max=100 droite.defl=50
    //% inlineInputMode=inline
    //% group="Déplacements" weight=70
    export function roues(gauche: number, droite: number): void {
        moteur(CoteRobot.Gauche, gauche)
        moteur(CoteRobot.Droite, droite)
    }

    /**
     * Fait avancer le robot tout droit.
     * @param vitesse de 0 à 100 %, eg: 50
     */
    //% blockId=rover_avancer block="avancer vitesse $vitesse \\%"
    //% vitesse.min=0 vitesse.max=100 vitesse.defl=50
    //% group="Déplacements" weight=100
    export function avancer(vitesse: number): void {
        roues(vitesse, vitesse)
    }

    /**
     * Fait reculer le robot tout droit.
     * @param vitesse de 0 à 100 %, eg: 50
     */
    //% blockId=rover_reculer block="reculer vitesse $vitesse \\%"
    //% vitesse.min=0 vitesse.max=100 vitesse.defl=50
    //% group="Déplacements" weight=95
    export function reculer(vitesse: number): void {
        roues(-vitesse, -vitesse)
    }

    /**
     * Fait tourner le robot sur place (une roue avance, l'autre recule).
     * @param cote sens du virage
     * @param vitesse de 0 à 100 %, eg: 40
     */
    //% blockId=rover_tourner block="tourner à $cote vitesse $vitesse \\%"
    //% vitesse.min=0 vitesse.max=100 vitesse.defl=40
    //% group="Déplacements" weight=90
    export function tourner(cote: CoteRobot, vitesse: number): void {
        if (cote == CoteRobot.Gauche) {
            roues(-vitesse, vitesse)
        } else {
            roues(vitesse, -vitesse)
        }
    }

    /**
     * Arrête les deux roues.
     */
    //% blockId=rover_arreter block="arrêter le robot"
    //% group="Déplacements" weight=85
    export function arreter(): void {
        simRoue(CoteRobot.Gauche, 0)
        simRoue(CoteRobot.Droite, 0)
    }

    // ---------- Réglage des roues ----------
    // Deux moteurs ne tournent jamais tout à fait à la même vitesse : le robot tourne un peu en avançant. On ralentit la
    // roue la plus rapide ; tous les blocs de déplacement en tiennent compte. Seulement sur le vrai robot : le robot
    // dessiné du simulateur a deux roues pareilles.

    /**
     * Ralentit la roue gauche quand elle va plus vite que la droite (le robot tourne vers la droite en avançant).
     * Tous les blocs de déplacement en tiennent compte. À placer dans « au démarrage ».
     * @param pourcentage de 50 à 100 %, eg: 100
     */
    //% blockId=rover_regler_gauche block="régler la roue gauche à $pourcentage \\%"
    //% pourcentage.min=50 pourcentage.max=100 pourcentage.defl=100
    //% group="Déplacements" weight=50
    export function reglerRoueGauche(pourcentage: number): void {
    }

    /**
     * Ralentit la roue droite quand elle va plus vite que la gauche (le robot tourne vers la gauche en avançant).
     * Tous les blocs de déplacement en tiennent compte. À placer dans « au démarrage ».
     * @param pourcentage de 50 à 100 %, eg: 100
     */
    //% blockId=rover_regler_droite block="régler la roue droite à $pourcentage \\%"
    //% pourcentage.min=50 pourcentage.max=100 pourcentage.defl=100
    //% group="Déplacements" weight=49
    export function reglerRoueDroite(pourcentage: number): void {
    }

    // ---------- La lumière « L » de la carte ----------

    /**
     * Allume la petite lumière « L » de la carte du Rover.
     */
    //% blockId=rover_allumer block="allumer la lumière"
    //% group="Lumière" weight=100
    export function allumerLumiere(): void {
        simPhares(0xffffff)
    }

    /**
     * Éteint la petite lumière « L » de la carte du Rover.
     */
    //% blockId=rover_eteindre block="éteindre la lumière"
    //% group="Lumière" weight=90
    export function eteindreLumiere(): void {
        simPhares(0)
    }
}
