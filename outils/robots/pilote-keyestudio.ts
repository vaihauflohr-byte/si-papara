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
 *   télécommande      : récepteur infrarouge P16 (télécommande Keyestudio, signal NEC)
 *   18 lumières       : barrette KEYES-2812-18R (WS2812) sur P5, la broche du bouton A
 *   buzzer            : P0 (blocs Musique de MakeCode)
 * Dans le simulateur de MakeCode, un robot dessiné apparaît sous la micro:bit (voir « Dans le simulateur » plus bas).
 * Sur le vrai robot, si le circuit des moteurs ne répond pas, la micro:bit affiche ✘ puis le nom du robot qui est
 * vraiment là (MECANUM, MAQUEEN : le programme a été fait pour un autre robot) ou « ON ? » (voir verifierCircuit).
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

// les touches de la télécommande Keyestudio (flèches, OK, chiffres, * et #) (codes du signal NEC)
enum ToucheTelecommande {
    //% block="▲"
    Haut = 70,
    //% block="▼"
    Bas = 21,
    //% block="◀"
    Gauche = 68,
    //% block="▶"
    Droite = 67,
    //% block="OK"
    OK = 64,
    //% block="1"
    Un = 22,
    //% block="2"
    Deux = 25,
    //% block="3"
    Trois = 13,
    //% block="4"
    Quatre = 12,
    //% block="5"
    Cinq = 24,
    //% block="6"
    Six = 94,
    //% block="7"
    Sept = 8,
    //% block="8"
    Huit = 28,
    //% block="9"
    Neuf = 90,
    //% block="*"
    Etoile = 66,
    //% block="0"
    Zero = 82,
    //% block="#"
    Diese = 74
}

//% color="#E67E22" weight=100 icon="" block="Robot"
//% groups="['Déplacements', 'Capteurs', 'Phares', 'Télécommande', 'Lumières']"
namespace robot {
    // Pas de valeur initiale ici : ce fichier peut s'exécuter après main.ts
    let pret: boolean
    // le robot que le simulateur de robots de MakeCode reconnaît (numéro du KS0426 dans l'extension microbit-robot)
    const SIM_PRODUIT = 0x3c767e02
    // les évènements de la télécommande (numéro libre)
    const EV_TELECOMMANDE = 0x5250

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

    // Pas de valeur initiale ici : ce fichier peut s'exécuter après main.ts
    let circuitVerifie: boolean

    // Le premier ordre sur le vrai robot vérifie que le circuit répond (0 : il a répondu). Au démarrage, il s'allume
    // peut-être encore : on réessaie une demi-seconde. Toujours rien : la micro:bit affiche ✘ puis le nom du robot qui
    // est vraiment là (le programme a été fait sur la page d'un autre robot : ses blocs parlent à une autre carte), ou
    // « ON ? » si aucune carte ne répond (interrupteur sur OFF, batterie vide).
    function verifierCircuit(): void {
        if (circuitVerifie || enSimulation()) return
        circuitVerifie = true
        const sonde = pins.createBuffer(1)   // un seul octet (le registre 0) : ne change rien sur la carte qui répond
        for (let essai = 0; essai < 10; essai++) {
            if (pins.i2cWriteBuffer(0x43, sonde) == 0) return
            basic.pause(50)
        }
        let nom = "ON ?"
        const sondeMecanum = pins.createBuffer(2)   // Mecanum V2.0 : registre 0x01 (une roue) à 0, il reste arrêté
        sondeMecanum[0] = 0x01
        if (pins.i2cWriteBuffer(0x30, sondeMecanum) == 0 || pins.i2cWriteBuffer(0x47, sonde) == 0) nom = "MECANUM"
        else if (pins.i2cWriteBuffer(0x10, sonde) == 0) nom = "MAQUEEN"
        basic.showIcon(IconNames.No)
        basic.showString(nom, 100)
        basic.showIcon(IconNames.No)
    }

    function demarrerCircuit(): void {
        if (pret) return
        verifierCircuit()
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
        // le réglage des roues : sur le vrai robot seulement (le robot dessiné a deux roues pareilles)
        if (!enSimulation()) vitesse = corriger(cote, vitesse)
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

    // ---------- Réglage des roues ----------
    // Deux moteurs ne tournent jamais tout à fait à la même vitesse : le robot tourne un peu en avançant. On ralentit la
    // roue la plus rapide ; tous les blocs de déplacement en tiennent compte. Seulement sur le vrai robot : le robot
    // dessiné du simulateur a deux roues pareilles.
    // Pas de valeur initiale ici : ce fichier peut s'exécuter après main.ts (sans réglage : 100 %)
    let reglageGauche: number
    let reglageDroite: number
    let regleGauche: boolean
    let regleDroite: boolean

    function corriger(cote: CoteRobot, vitesse: number): number {
        if (cote == CoteRobot.Droite) {
            if (regleDroite) return Math.round(vitesse * reglageDroite / 100)
        } else {
            if (regleGauche) return Math.round(vitesse * reglageGauche / 100)
        }
        return vitesse
    }

    /**
     * Ralentit la roue gauche quand elle va plus vite que la droite (le robot tourne vers la droite en avançant).
     * Tous les blocs de déplacement en tiennent compte. À placer dans « au démarrage ».
     * @param pourcentage de 50 à 100 %, eg: 100
     */
    //% blockId=ks0426_regler_gauche block="régler la roue gauche à $pourcentage \\%"
    //% pourcentage.min=50 pourcentage.max=100 pourcentage.defl=100
    //% group="Déplacements" weight=50
    export function reglerRoueGauche(pourcentage: number): void {
        reglageGauche = Math.constrain(pourcentage, 0, 100)
        regleGauche = true
    }

    /**
     * Ralentit la roue droite quand elle va plus vite que la gauche (le robot tourne vers la gauche en avançant).
     * Tous les blocs de déplacement en tiennent compte. À placer dans « au démarrage ».
     * @param pourcentage de 50 à 100 %, eg: 100
     */
    //% blockId=ks0426_regler_droite block="régler la roue droite à $pourcentage \\%"
    //% pourcentage.min=50 pourcentage.max=100 pourcentage.defl=100
    //% group="Déplacements" weight=49
    export function reglerRoueDroite(pourcentage: number): void {
        reglageDroite = Math.constrain(pourcentage, 0, 100)
        regleDroite = true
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
     * Vrai si le capteur à ultrasons répond. Faux : il n'est pas alimenté ou pas branché (allume le robot, interrupteur à
     * l'arrière, batterie chargée ; vérifie que le capteur est bien enfoncé dans son connecteur). « distance devant »
     * rend alors 400, comme s'il n'y avait rien devant.
     */
    //% blockId=ks0426_ultrason_repond block="le capteur de distance répond"
    //% group="Capteurs" weight=99
    export function capteurDistanceRepond(): boolean {
        if (enSimulation()) return true
        // un écho est en cours (celui de la mesure d'avant) : le capteur marche
        if (pins.digitalReadPin(DigitalPin.P15) == 1) return true
        pins.digitalWritePin(DigitalPin.P14, 0)
        control.waitMicros(2)
        pins.digitalWritePin(DigitalPin.P14, 1)
        control.waitMicros(10)
        pins.digitalWritePin(DigitalPin.P14, 0)
        // un capteur qui marche lève l'écho moins d'1 ms après l'impulsion, même s'il n'y a rien devant
        // control.micros() repart de 0 toutes les 18 min environ (2^30 µs) : « & 0x3fffffff » garde le bon écart
        const debut = control.micros()
        while (((control.micros() - debut) & 0x3fffffff) < 5000) {
            if (pins.digitalReadPin(DigitalPin.P15) == 1) return true
        }
        return false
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

    // ---------- Télécommande (récepteur infrarouge P16) ----------
    // Chaque touche envoie un signal « NEC » : 9 ms + 4,5 ms pour commencer, puis 32 bits (adresse sur 16 bits, code de la
    // touche, code inversé) ; un 0 dure 1,125 ms, un 1 2,25 ms (impulsion + silence). Touche gardée enfoncée : un signal
    // de répétition (9 + 2,25 ms) toutes les 110 ms. Décodage repris de l'extension officielle DFRobot de la Maqueen
    // (pxt-dfrobot_newir, tirée de makerbit-ir-receiver) : on additionne chaque impulsion et le silence qui la suit.
    // Pas de valeur initiale ici : ce fichier peut s'exécuter après main.ts
    let irPret: boolean
    let irBits: number          // bits reçus du signal en cours (-1 : pas de signal en cours)
    let irCode: number
    let irInverse: number
    let irDernier: number       // dernier code reçu (-1 : rien encore)
    let irQuand: number         // moment du dernier signal (code ou répétition), en ms

    function irRecevoir(duree: number): void {
        if (duree < 2700) {                     // un bit : 1,125 ms → 0, 2,25 ms → 1
            if (irBits < 0) return
            let bit = 0
            if (duree >= 1600) bit = 1
            if (irBits >= 16 && irBits < 24) irCode = irCode | (bit << (irBits - 16))
            if (irBits >= 24) irInverse = irInverse | (bit << (irBits - 24))
            irBits++
            if (irBits == 32) {
                irBits = -1
                if ((irCode ^ irInverse) == 0xff) {
                    irDernier = irCode
                    irQuand = input.runningTime()
                    // + 1 : la valeur 0 veut dire « n'importe quelle valeur » pour les évènements
                    control.raiseEvent(EV_TELECOMMANDE, irCode + 1)
                }
            }
            return
        }
        irBits = -1
        if (duree < 12500) {                    // répétition : la touche est toujours enfoncée
            if (irDernier >= 0) irQuand = input.runningTime()
        } else if (duree < 14500) {             // début d'un signal
            irBits = 0
            irCode = 0
            irInverse = 0
        }
    }

    function demarrerTelecommande(): void {
        if (irPret) return
        irPret = true
        irBits = -1
        irDernier = -1
        irQuand = 0
        let impulsion = 0
        pins.setPull(DigitalPin.P16, PinPullMode.PullUp)
        pins.onPulsed(DigitalPin.P16, PulseValue.Low, function () {
            impulsion = pins.pulseDuration()
        })
        pins.onPulsed(DigitalPin.P16, PulseValue.High, function () {
            irRecevoir(impulsion + pins.pulseDuration())
        })
    }

    /**
     * Lance ces blocs quand on appuie sur une touche de la télécommande Keyestudio (flèches, OK, chiffres, * et #).
     * @param touche la touche
     */
    //% blockId=ks0426_telecommande block="lorsque la touche $touche de la télécommande est pressée"
    //% touche.fieldEditor="gridpicker" touche.fieldOptions.columns=3
    //% group="Télécommande" weight=50 advanced=true
    export function surTouche(touche: ToucheTelecommande, handler: () => void): void {
        demarrerTelecommande()
        control.onEvent(EV_TELECOMMANDE, touche + 1, handler)
    }

    /**
     * Lance ces blocs quand on appuie sur n'importe quelle touche de la télécommande ;
     * « code de la touche » dit laquelle.
     */
    //% blockId=ks0426_telecommande_toutes block="lorsqu'une touche de la télécommande est pressée"
    //% group="Télécommande" weight=49 advanced=true
    export function surToucheQuelconque(handler: () => void): void {
        demarrerTelecommande()
        control.onEvent(EV_TELECOMMANDE, EventBusValue.MICROBIT_EVT_ANY, handler)
    }

    /**
     * Vrai tant que la touche est gardée enfoncée : pour piloter le robot comme une voiture télécommandée,
     * dans « toujours ».
     * @param touche la touche
     */
    //% blockId=ks0426_telecommande_enfoncee block="touche $touche de la télécommande enfoncée"
    //% touche.fieldEditor="gridpicker" touche.fieldOptions.columns=3
    //% group="Télécommande" weight=48 advanced=true
    export function toucheEnfoncee(touche: ToucheTelecommande): boolean {
        demarrerTelecommande()
        return irDernier == touche && input.runningTime() - irQuand < 200
    }

    /**
     * Le code de la dernière touche reçue (-1 si aucune). Affiche-le pour connaître le code d'une touche.
     */
    //% blockId=ks0426_telecommande_code block="code de la touche de la télécommande"
    //% group="Télécommande" weight=47 advanced=true
    export function codeTouche(): number {
        demarrerTelecommande()
        return irDernier
    }

    /**
     * Le code d'une touche, à comparer avec « code de la touche de la télécommande ».
     * @param touche la touche
     */
    //% blockId=ks0426_telecommande_valeur block="code de $touche"
    //% touche.fieldEditor="gridpicker" touche.fieldOptions.columns=3
    //% group="Télécommande" weight=46 advanced=true
    export function valeurTouche(touche: ToucheTelecommande): number {
        return touche
    }

    // ---------- Lumières : la barrette de 18 lumières, à l'avant du robot (WS2812, broche P5) ----------
    // 3 octets par lumière, dans l'ordre vert, rouge, bleu. Un tiers de la force : les lumières à fond éblouissent et
    // vident la batterie.
    let lumieres: Buffer

    function couleurLumiere(n: number, rouge: number, vert: number, bleu: number): void {
        if (!lumieres) lumieres = pins.createBuffer(18 * 3)
        if (n < 0 || n >= 18) return
        lumieres[3 * n] = Math.idiv(Math.constrain(vert, 0, 255), 3)
        lumieres[3 * n + 1] = Math.idiv(Math.constrain(rouge, 0, 255), 3)
        lumieres[3 * n + 2] = Math.idiv(Math.constrain(bleu, 0, 255), 3)
    }

    function montrerLumieres(): void {
        if (!lumieres) lumieres = pins.createBuffer(18 * 3)
        // le simulateur de MakeCode ne dessine pas ces lumières
        if (enSimulation()) return
        light.sendWS2812Buffer(lumieres, DigitalPin.P5)
    }

    // une couleur des phares (rouge, vert, bleu…) en rouge, vert, bleu de 0 à 255
    function rvb(couleur: CouleurPhares): number[] {
        switch (couleur) {
            case CouleurPhares.Rouge: return [255, 0, 0]
            case CouleurPhares.Vert: return [0, 255, 0]
            case CouleurPhares.Bleu: return [0, 0, 255]
            case CouleurPhares.Jaune: return [255, 255, 0]
            case CouleurPhares.Violet: return [255, 0, 255]
            case CouleurPhares.Blanc: return [255, 255, 255]
            default: return [0, 0, 0]
        }
    }

    /**
     * Allume toutes les lumières (la barrette de 18 lumières, à l'avant du robot) dans une couleur.
     * La barrette est branchée sur la broche P5, celle du bouton A : le bouton A marche toujours, mais un appui
     * peut changer la couleur de la première lumière jusqu'au prochain bloc Lumières.
     * @param couleur la couleur
     */
    //% blockId=ks0426_lumieres block="lumières $couleur"
    //% group="Lumières" weight=40 advanced=true
    export function lumieresCouleur(couleur: CouleurPhares): void {
        const c = rvb(couleur)
        for (let n = 0; n < 18; n++) couleurLumiere(n, c[0], c[1], c[2])
        montrerLumieres()
    }

    /**
     * Montre une valeur sur les lumières (la barrette de 18 lumières, à l'avant du robot), comme une jauge : plus la valeur est grande,
     * plus il y a de lumières allumées ; aucune à 0, les 18 à « jusqu'à » et au-dessus. On la voit de loin, même
     * quand le robot roule : par exemple la distance devant, jusqu'à 40 cm.
     * @param valeur la valeur à montrer, par exemple la distance devant
     * @param max la valeur qui allume toutes les lumières, eg: 40
     * @param couleur la couleur des lumières allumées
     */
    //% blockId=ks0426_lumieres_jauge block="montrer $valeur sur les lumières jusqu'à $max en $couleur"
    //% max.defl=40 couleur.defl=CouleurPhares.Vert
    //% inlineInputMode=inline
    //% group="Lumières" weight=39 advanced=true
    export function lumieresJauge(valeur: number, max: number, couleur: CouleurPhares): void {
        const c = rvb(couleur)
        let allumees = 0
        if (max > 0) allumees = Math.constrain(Math.round(valeur * 18 / max), 0, 18)
        else if (valeur > 0) allumees = 18
        for (let n = 0; n < 18; n++) {
            if (n < allumees) couleurLumiere(n, c[0], c[1], c[2])
            else couleurLumiere(n, 0, 0, 0)
        }
        montrerLumieres()
    }

    /**
     * Allume une des lumières (la barrette de 18 lumières, à l'avant du robot) dans une couleur.
     * @param numero de 1 à 18, eg: 1
     * @param couleur la couleur
     */
    //% blockId=ks0426_lumiere block="lumière n° $numero $couleur"
    //% numero.min=1 numero.max=18 numero.defl=1
    //% group="Lumières" weight=38 advanced=true
    export function lumiereCouleur(numero: number, couleur: CouleurPhares): void {
        const c = rvb(couleur)
        couleurLumiere(Math.round(numero) - 1, c[0], c[1], c[2])
        montrerLumieres()
    }

    /**
     * Allume une des lumières (la barrette de 18 lumières, à l'avant du robot) : rouge, vert et bleu de 0 à 255.
     * @param numero de 1 à 18, eg: 1
     * @param rouge eg: 255
     * @param vert eg: 0
     * @param bleu eg: 0
     */
    //% blockId=ks0426_lumiere_rvb block="lumière n° $numero rouge $rouge vert $vert bleu $bleu"
    //% numero.min=1 numero.max=18 numero.defl=1
    //% rouge.min=0 rouge.max=255 vert.min=0 vert.max=255 bleu.min=0 bleu.max=255
    //% inlineInputMode=inline
    //% group="Lumières" weight=37 advanced=true
    export function lumiereRVB(numero: number, rouge: number, vert: number, bleu: number): void {
        couleurLumiere(Math.round(numero) - 1, rouge, vert, bleu)
        montrerLumieres()
    }

    /**
     * Allume les lumières (la barrette de 18 lumières, à l'avant du robot) en arc-en-ciel.
     */
    //% blockId=ks0426_arc_en_ciel block="lumières arc-en-ciel"
    //% group="Lumières" weight=36 advanced=true
    export function arcEnCiel(): void {
        for (let n = 0; n < 18; n++) {
            // teinte de 0 à 300° (du rouge au violet), par parts de 60°
            const t = Math.idiv(n * 300, Math.max(1, 18 - 1))
            const part = Math.idiv(t, 60)
            const monte = Math.idiv((t % 60) * 255, 60)
            const descend = 255 - monte
            if (part == 0) couleurLumiere(n, 255, monte, 0)
            else if (part == 1) couleurLumiere(n, descend, 255, 0)
            else if (part == 2) couleurLumiere(n, 0, 255, monte)
            else if (part == 3) couleurLumiere(n, 0, descend, 255)
            else if (part == 4) couleurLumiere(n, monte, 0, 255)
            else couleurLumiere(n, 255, 0, descend)
        }
        montrerLumieres()
    }

    /**
     * Éteint toutes les lumières (la barrette de 18 lumières, à l'avant du robot).
     */
    //% blockId=ks0426_eteindre_lumieres block="éteindre les lumières"
    //% group="Lumières" weight=35 advanced=true
    export function eteindreLumieres(): void {
        for (let n = 0; n < 18; n++) couleurLumiere(n, 0, 0, 0)
        montrerLumieres()
    }
}
