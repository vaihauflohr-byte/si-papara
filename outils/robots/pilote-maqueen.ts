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
 * Dans le simulateur de MakeCode, un robot dessiné apparaît sous la micro:bit (voir « Dans le simulateur » plus bas).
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
    // le robot que le simulateur de robots de MakeCode reconnaît (numéro de la Maqueen dans l'extension microbit-robot)
    const SIM_PRODUIT = 0x325e1e40

    // ---------- Dans le simulateur de MakeCode : le robot dessiné sous la micro:bit ----------
    // MakeCode a un simulateur de robots (canal « robot », celui de l'extension microbit-robot de Microsoft) : il dessine
    // le robot sur un tapis (gris clair, une ligne noire, des caisses à pousser). Les blocs lui envoient la vitesse des
    // roues et la couleur des phares ; il renvoie ce que voient les capteurs de sol (1023 sur la ligne noire, 0 sur le
    // tapis) et l'ultrason (en cm). « shim=TD_NOOP » : ces fonctions ne marchent que dans le simulateur, elles
    // n'existent pas dans le programme envoyé au robot.
    // Pas de valeur initiale ici non plus : ce fichier peut s'exécuter après main.ts
    let simId: string
    let simGauche: number
    let simDroite: number
    let simCouleur: number
    let simCapteurs: number        // 1 : capteurs de sol, 2 : ultrason
    let simSol: number[]           // les 5 capteurs de sol du simulateur ; on lit 1 (gauche) et 3 (droite)
    let simDistance: number        // cm ; rien encore : -1

    let simActif: boolean

    // vrai dans le simulateur : simReperer n'existe que là (sur le robot, l'appel est enlevé et simActif reste faux)
    //% shim=TD_NOOP
    function simReperer(): void {
        simActif = true
    }
    function enSimulation(): boolean {
        simReperer()
        return !!simActif
    }

    // le premier bloc Robot lance l'échange avec le simulateur de robots (toutes les 40 ms)
    //% shim=TD_NOOP
    function simDemarrer(): void {
        if (simId) return
        simId = "sip" + Math.randomRange(0, 999999999)
        control.simmessages.onReceived("robot", function (msg: Buffer) {
            const s = msg.toString()
            if (s.indexOf("\"sensors\"") < 0) return
            const i = s.indexOf("\"lineDetectors\":[")
            if (i >= 0) {
                const j = s.indexOf("]", i)
                const lu: number[] = []
                for (const v of s.substr(i + 17, j - i - 17).split(",")) lu.push(parseFloat(v))
                simSol = lu
            }
            const k = s.indexOf("\"obstacleDistance\":")
            if (k >= 0) simDistance = parseFloat(s.substr(k + 19, 12))
        })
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
            + (simCouleur || 0) + ",\"assists\":0,\"sensors\":" + (simCapteurs || 0) + "}"), false)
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

    //% shim=TD_NOOP
    function simCapteur(quoi: number): void {
        if (((simCapteurs || 0) & quoi) == 0) {
            simCapteurs = (simCapteurs || 0) | quoi
            simEnvoyer()
        }
    }

    // ce que voit un capteur de sol dans le simulateur ; avant la première réponse : du noir (le robot est sur le tatami)
    function simSolNoir(cote: CoteRobot): boolean {
        simCapteur(1)
        if (!simSol || simSol.length < 4) return true
        return simSol[cote == CoteRobot.Droite ? 3 : 1] > 200
    }

    // la distance dans le simulateur ; rien devant (ou pas encore de réponse) : 400
    function simDistanceCm(): number {
        simCapteur(2)
        if (!(simDistance >= 0)) return 400
        return Math.min(400, Math.round(simDistance))
    }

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
        simRoue(cote, vitesse)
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
        if (enSimulation()) return simDistanceCm()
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
        if (enSimulation()) return simSolNoir(cote)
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
        simPhares(allume ? 0xff0000 : 0)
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
