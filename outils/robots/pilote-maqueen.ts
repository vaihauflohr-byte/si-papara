/**
 * Blocs du robot Maqueen de DFRobot (Maqueen Lite, extension officielle « maqueen », partie « Maqueen v4 »)
 * Mêmes blocs Robot que le robot Keyestudio : un programme écrit pour l'un se lit de la même façon sur l'autre.
 * Tout le pilote est dans ce fichier : aucune extension à ajouter.
 *
 * Branchements du robot (micro:bit), repris de l'extension officielle DFRobot :
 *   moteurs           : circuit en I2C (adresse 0x10) ; registre 0x00 moteur gauche (M1), 0x02 moteur droit (M2),
 *                       puis le sens (0 : avant, 1 : arrière) et la vitesse (0 à 255)
 *   ultrason          : Trig P1, Echo P2
 *   capteurs de sol   : gauche P13, droite P14 (0 sur le noir, 1 sur le blanc)
 *   phares            : deux LED rouges, gauche P8, droite P12
 *   pas de capteur d'obstacle infrarouge : le bloc « obstacle » utilise l'ultrason (moins de 6 cm)
 */

enum CoteRobot {
    //% block="gauche"
    Gauche = 0,
    //% block="droite"
    Droite = 1
}

enum CouleurPhares {
    //% block="rouge"
    Rouge,
    //% block="vert"
    Vert,
    //% block="bleu"
    Bleu,
    //% block="jaune"
    Jaune,
    //% block="violet"
    Violet,
    //% block="blanc"
    Blanc,
    //% block="éteints"
    Eteints
}

//% color="#E67E22" weight=100 icon="" block="Robot"
//% groups="['Déplacements', 'Capteurs', 'Phares']"
namespace robot {
    // ---------- Moteurs (circuit I2C, adresse 0x10) ----------

    /**
     * Fait tourner une roue. Vitesse négative = marche arrière.
     * @param cote roue à commander
     * @param vitesse de -100 à 100 %, eg: 50
     */
    //% blockId=mqfr_moteur block="roue $cote vitesse $vitesse \\%"
    //% vitesse.min=-100 vitesse.max=100 vitesse.defl=50
    //% group="Déplacements" weight=60
    export function moteur(cote: CoteRobot, vitesse: number): void {
        vitesse = Math.constrain(Math.round(vitesse), -100, 100)
        let buf = pins.createBuffer(3)
        buf[0] = 0x00
        if (cote == CoteRobot.Droite) buf[0] = 0x02
        buf[1] = 0
        if (vitesse < 0) buf[1] = 1
        buf[2] = Math.idiv(Math.abs(vitesse) * 255, 100)
        pins.i2cWriteBuffer(0x10, buf)
    }

    /**
     * Commande les deux roues en même temps. Vitesse négative = marche arrière.
     * @param gauche vitesse de la roue gauche en %, eg: 50
     * @param droite vitesse de la roue droite en %, eg: 50
     */
    //% blockId=mqfr_roues block="roues gauche $gauche \\% droite $droite \\%"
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
    //% blockId=mqfr_avancer block="avancer vitesse $vitesse \\%"
    //% vitesse.min=0 vitesse.max=100 vitesse.defl=50
    //% group="Déplacements" weight=100
    export function avancer(vitesse: number): void {
        roues(vitesse, vitesse)
    }

    /**
     * Fait reculer le robot tout droit.
     * @param vitesse de 0 à 100 %, eg: 50
     */
    //% blockId=mqfr_reculer block="reculer vitesse $vitesse \\%"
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
    //% blockId=mqfr_tourner block="tourner à $cote vitesse $vitesse \\%"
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
    //% blockId=mqfr_arreter block="arrêter le robot"
    //% group="Déplacements" weight=85
    export function arreter(): void {
        roues(0, 0)
    }

    // ---------- Capteurs ----------

    // une mesure de l'ultrason, comme l'extension officielle (0 si pas d'écho)
    function mesure(): number {
        let d = 0
        pins.digitalWritePin(DigitalPin.P1, 1)
        basic.pause(1)
        pins.digitalWritePin(DigitalPin.P1, 0)
        if (pins.digitalReadPin(DigitalPin.P2) == 0) {
            pins.digitalWritePin(DigitalPin.P1, 0)
            pins.digitalWritePin(DigitalPin.P1, 1)
            basic.pause(20)
            pins.digitalWritePin(DigitalPin.P1, 0)
            d = pins.pulseIn(DigitalPin.P2, PulseValue.High, 500 * 58)
        } else {
            pins.digitalWritePin(DigitalPin.P1, 1)
            pins.digitalWritePin(DigitalPin.P1, 0)
            basic.pause(20)
            pins.digitalWritePin(DigitalPin.P1, 0)
            d = pins.pulseIn(DigitalPin.P2, PulseValue.Low, 500 * 58)
        }
        return Math.round(d / 59)
    }

    /**
     * Distance mesurée par le capteur à ultrasons, en cm (400 si rien devant).
     */
    //% blockId=mqfr_distance block="distance devant (cm)"
    //% group="Capteurs" weight=100
    export function distance(): number {
        let d = mesure()
        let essais = 0
        while (d == 0 && essais < 3) {
            d = mesure()
            essais++
        }
        if (d <= 0) return 400
        return Math.min(400, d)
    }

    /**
     * Vrai si un obstacle est collé devant le robot.
     * La Maqueen n'a pas de capteur d'obstacle infrarouge : ce bloc utilise l'ultrason (moins de 6 cm), pour les deux côtés.
     * @param cote côté à regarder
     */
    //% blockId=mqfr_obstacle block="obstacle à $cote"
    //% group="Capteurs" weight=90
    export function obstacle(cote: CoteRobot): boolean {
        return distance() < 6
    }

    /**
     * Vrai si le capteur de sol (sous l'avant du robot) voit du noir.
     * @param cote capteur à lire
     */
    //% blockId=mqfr_ligne block="sol noir à $cote"
    //% group="Capteurs" weight=80
    export function ligne(cote: CoteRobot): boolean {
        if (cote == CoteRobot.Droite) return pins.digitalReadPin(DigitalPin.P14) == 0
        return pins.digitalReadPin(DigitalPin.P13) == 0
    }

    /**
     * Vrai si le capteur de sol (sous l'avant du robot) voit du blanc,
     * par exemple le bord blanc du tatami.
     * @param cote capteur à lire
     */
    //% blockId=mqfr_sol_blanc block="sol blanc à $cote"
    //% group="Capteurs" weight=79
    export function solBlanc(cote: CoteRobot): boolean {
        return !ligne(cote)
    }

    /**
     * Luminosité mesurée par l'écran de la micro:bit (0 à 255).
     */
    //% blockId=mqfr_luminosite block="luminosité"
    //% group="Capteurs" weight=70
    export function luminosite(): number {
        return input.lightLevel()
    }

    // ---------- Phares ----------

    /**
     * Allume les deux phares avant. La Maqueen n'a que deux phares rouges :
     * ils s'allument dès qu'une des trois couleurs n'est pas à 0.
     * @param rouge eg: 255
     * @param vert eg: 0
     * @param bleu eg: 0
     */
    //% blockId=mqfr_phares_rvb block="phares rouge $rouge vert $vert bleu $bleu"
    //% rouge.min=0 rouge.max=255 vert.min=0 vert.max=255 bleu.min=0 bleu.max=255
    //% inlineInputMode=inline
    //% group="Phares" weight=90
    export function pharesRVB(rouge: number, vert: number, bleu: number): void {
        let allume = 0
        if (rouge > 0 || vert > 0 || bleu > 0) allume = 1
        pins.digitalWritePin(DigitalPin.P8, allume)
        pins.digitalWritePin(DigitalPin.P12, allume)
    }

    /**
     * Allume les deux phares avant. La Maqueen n'a que deux phares rouges :
     * toutes les couleurs les allument, « éteints » les éteint.
     * @param couleur couleur des phares
     */
    //% blockId=mqfr_phares block="phares $couleur"
    //% group="Phares" weight=100
    export function phares(couleur: CouleurPhares): void {
        if (couleur == CouleurPhares.Eteints) {
            pharesRVB(0, 0, 0)
        } else {
            pharesRVB(255, 0, 0)
        }
    }
}
