/**
 * Blocs du robot Keyestudio KS0426 (Mini Smart Robot Car V2)
 * Tout le pilote est dans ce fichier : aucune extension à ajouter.
 *
 * Branchements du robot (micro:bit) :
 *   moteurs et phares : circuit PCA9685 en I2C (adresse 0x43)
 *   ultrason          : Trig P14, Echo P15
 *   capteurs obstacle : gauche P2, droite P11 (= bouton B !)
 *   capteurs de ligne : gauche P13, droite P12
 *   luminosité        : P1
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
    // Pas de valeur initiale ici : ce fichier peut s'exécuter après main.ts
    let pret: boolean
    // le robot que le simulateur de robots de MakeCode reconnaît (numéro du KS0426 dans l'extension microbit-robot)
    const SIM_PRODUIT = 0x3c767e02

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

    // ---------- Circuit PCA9685 (adresse I2C 0x43) ----------
    function ecrireRegistre(registre: number, valeur: number): void {
        let buf = pins.createBuffer(2)
        buf[0] = registre
        buf[1] = valeur
        pins.i2cWriteBuffer(0x43, buf)
    }

    function lireRegistre(registre: number): number {
        pins.i2cWriteNumber(0x43, registre, NumberFormat.UInt8BE)
        return pins.i2cReadNumber(0x43, NumberFormat.UInt8BE)
    }

    function sortie(canal: number, valeur: number): void {
        let buf = pins.createBuffer(5)
        buf[0] = 0x06 + 4 * canal
        buf[1] = 0
        buf[2] = 0
        buf[3] = valeur & 0xff
        buf[4] = (valeur >> 8) & 0xff
        pins.i2cWriteBuffer(0x43, buf)
    }

    function demarrerCircuit(): void {
        if (pret) return
        ecrireRegistre(0x00, 0x00)
        // fréquence 50 Hz : 25 MHz / 4096 / 50 - 1 = 121
        let ancien = lireRegistre(0x00)
        ecrireRegistre(0x00, (ancien & 0x7f) | 0x10)
        ecrireRegistre(0xfe, 121)
        ecrireRegistre(0x00, ancien)
        control.waitMicros(5000)
        ecrireRegistre(0x00, ancien | 0xa1)
        for (let canal = 0; canal < 16; canal++) {
            sortie(canal, 0)
        }
        // phares éteints (ils s'allument quand la sortie est à 0)
        sortie(4, 4095)
        sortie(5, 4095)
        sortie(6, 4095)
        pret = true
    }

    // ---------- Déplacements ----------

    /**
     * Fait tourner une roue. Vitesse négative = marche arrière.
     * @param cote roue à commander
     * @param vitesse de -100 à 100 %, eg: 50
     */
    //% blockId=ks0426_moteur block="roue $cote vitesse $vitesse \\%"
    //% vitesse.min=-100 vitesse.max=100 vitesse.defl=50
    //% group="Déplacements" weight=60
    export function moteur(cote: CoteRobot, vitesse: number): void {
        demarrerCircuit()
        vitesse = Math.constrain(Math.round(vitesse), -100, 100)
        let canalSens = 0
        let canalVitesse = 1
        if (cote == CoteRobot.Droite) {
            canalSens = 2
            canalVitesse = 3
        }
        if (vitesse >= 0) {
            sortie(canalSens, 0)
        } else {
            sortie(canalSens, 4095)
        }
        sortie(canalVitesse, Math.idiv(Math.abs(vitesse) * 4095, 100))
        simRoue(cote, vitesse)
    }

    /**
     * Commande les deux roues en même temps. Vitesse négative = marche arrière.
     * @param gauche vitesse de la roue gauche en %, eg: 50
     * @param droite vitesse de la roue droite en %, eg: 50
     */
    //% blockId=ks0426_roues block="roues gauche $gauche \\% droite $droite \\%"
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
    //% blockId=ks0426_avancer block="avancer vitesse $vitesse \\%"
    //% vitesse.min=0 vitesse.max=100 vitesse.defl=50
    //% group="Déplacements" weight=100
    export function avancer(vitesse: number): void {
        roues(vitesse, vitesse)
    }

    /**
     * Fait reculer le robot tout droit.
     * @param vitesse de 0 à 100 %, eg: 50
     */
    //% blockId=ks0426_reculer block="reculer vitesse $vitesse \\%"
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
    //% blockId=ks0426_tourner block="tourner à $cote vitesse $vitesse \\%"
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
    //% blockId=ks0426_arreter block="arrêter le robot"
    //% group="Déplacements" weight=85
    export function arreter(): void {
        demarrerCircuit()
        sortie(0, 0)
        sortie(1, 0)
        sortie(2, 0)
        sortie(3, 0)
        simRoue(CoteRobot.Gauche, 0)
        simRoue(CoteRobot.Droite, 0)
    }

    // ---------- Capteurs ----------

    /**
     * Distance mesurée par le capteur à ultrasons, en cm (400 si rien devant).
     */
    //% blockId=ks0426_distance block="distance devant (cm)"
    //% group="Capteurs" weight=100
    export function distance(): number {
        if (enSimulation()) return simDistanceCm()
        pins.digitalWritePin(DigitalPin.P14, 0)
        control.waitMicros(2)
        pins.digitalWritePin(DigitalPin.P14, 1)
        control.waitMicros(10)
        pins.digitalWritePin(DigitalPin.P14, 0)
        let duree = pins.pulseIn(DigitalPin.P15, PulseValue.High, 25000)
        if (duree <= 0) return 400
        // la mesure de durée de la micro:bit V1 est faussée : correction du fabricant
        let diviseur = 58
        if (control.hardwareVersion() == "1") diviseur = 40
        return Math.min(400, Math.round(duree / diviseur))
    }

    /**
     * Vrai si le capteur infrarouge avant voit un obstacle.
     * Attention : le capteur droit utilise la même broche que le bouton B.
     * @param cote capteur à lire
     */
    //% blockId=ks0426_obstacle block="obstacle à $cote"
    //% group="Capteurs" weight=90
    export function obstacle(cote: CoteRobot): boolean {
        // simulateur : pas de capteur infrarouge dessiné, l'ultrason à moins de 8 cm le remplace
        if (enSimulation()) return simDistanceCm() < 8
        let broche = DigitalPin.P2
        if (cote == CoteRobot.Droite) broche = DigitalPin.P11
        pins.setPull(broche, PinPullMode.PullNone)
        return pins.digitalReadPin(broche) == 0
    }

    /**
     * Vrai si le capteur de ligne (sous l'avant du robot) voit du noir.
     * @param cote capteur à lire
     */
    //% blockId=ks0426_ligne block="sol noir à $cote"
    //% group="Capteurs" weight=80
    export function ligne(cote: CoteRobot): boolean {
        if (enSimulation()) return simSolNoir(cote)
        let broche = DigitalPin.P13
        if (cote == CoteRobot.Droite) broche = DigitalPin.P12
        pins.setPull(broche, PinPullMode.PullNone)
        return pins.digitalReadPin(broche) == 1
    }

    /**
     * Vrai si le capteur de ligne (sous l'avant du robot) voit du blanc,
     * par exemple le bord blanc du tatami.
     * @param cote capteur à lire
     */
    //% blockId=ks0426_sol_blanc block="sol blanc à $cote"
    //% group="Capteurs" weight=79
    export function solBlanc(cote: CoteRobot): boolean {
        return !ligne(cote)
    }

    /**
     * Luminosité mesurée par la photorésistance du robot (0 à 1023).
     */
    //% blockId=ks0426_luminosite block="luminosité"
    //% group="Capteurs" weight=70
    export function luminosite(): number {
        return pins.analogReadPin(AnalogPin.P1)
    }

    // ---------- Phares ----------

    /**
     * Allume les deux phares avant de la couleur choisie (0 à 255 par couleur).
     * @param rouge eg: 255
     * @param vert eg: 0
     * @param bleu eg: 0
     */
    //% blockId=ks0426_phares_rvb block="phares rouge $rouge vert $vert bleu $bleu"
    //% rouge.min=0 rouge.max=255 vert.min=0 vert.max=255 bleu.min=0 bleu.max=255
    //% inlineInputMode=inline
    //% group="Phares" weight=90
    export function pharesRVB(rouge: number, vert: number, bleu: number): void {
        demarrerCircuit()
        sortie(6, 4095 - Math.idiv(Math.constrain(rouge, 0, 255) * 4095, 255))
        sortie(5, 4095 - Math.idiv(Math.constrain(vert, 0, 255) * 4095, 255))
        sortie(4, 4095 - Math.idiv(Math.constrain(bleu, 0, 255) * 4095, 255))
        simPhares((Math.constrain(rouge, 0, 255) << 16) | (Math.constrain(vert, 0, 255) << 8) | Math.constrain(bleu, 0, 255))
    }

    /**
     * Allume les deux phares avant d'une couleur.
     * @param couleur couleur des phares
     */
    //% blockId=ks0426_phares block="phares $couleur"
    //% group="Phares" weight=100
    export function phares(couleur: CouleurPhares): void {
        switch (couleur) {
            case CouleurPhares.Rouge: pharesRVB(255, 0, 0); break
            case CouleurPhares.Vert: pharesRVB(0, 255, 0); break
            case CouleurPhares.Bleu: pharesRVB(0, 0, 255); break
            case CouleurPhares.Jaune: pharesRVB(255, 255, 0); break
            case CouleurPhares.Violet: pharesRVB(255, 0, 255); break
            case CouleurPhares.Blanc: pharesRVB(255, 255, 255); break
            default: pharesRVB(0, 0, 0)
        }
    }
}
