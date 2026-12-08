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
 *   télécommande      : récepteur infrarouge P16 (télécommande DFRobot, signal NEC)
 *   4 lumières RVB    : sous le robot (WS2812), P15
 *   servomoteurs      : prises S1 et S2, circuit I2C 0x10, registres 0x14 et 0x15 (angle en degrés)
 *   buzzer            : P0 (blocs Musique de MakeCode)
 * Dans le simulateur de MakeCode, un robot dessiné apparaît sous la micro:bit (voir « Dans le simulateur » plus bas).
 * Sur le vrai robot, si le circuit des moteurs ne répond pas, la micro:bit affiche ✘ puis le nom du robot qui est
 * vraiment là (MECANUM, KEYESTUDIO : le programme a été fait pour un autre robot) ou « ON ? » (voir envoyer).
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

// les touches de la télécommande DFRobot de la Maqueen (▲ ▼, |◀◀ ▶|| ▶▶|, chiffres…) (codes du signal NEC)
enum ToucheTelecommande {
    //% block="POWER"
    Marche = 0,
    //% block="VOL+"
    VolumePlus = 1,
    //% block="FUNC/STOP"
    Fonction = 2,
    //% block="|◀◀"
    Gauche = 4,
    //% block="▶||"
    OK = 5,
    //% block="▶▶|"
    Droite = 6,
    //% block="▼"
    Bas = 8,
    //% block="VOL-"
    VolumeMoins = 9,
    //% block="▲"
    Haut = 10,
    //% block="0"
    Zero = 12,
    //% block="EQ"
    EQ = 13,
    //% block="ST/REPT"
    Repeter = 14,
    //% block="1"
    Un = 16,
    //% block="2"
    Deux = 17,
    //% block="3"
    Trois = 18,
    //% block="4"
    Quatre = 20,
    //% block="5"
    Cinq = 21,
    //% block="6"
    Six = 22,
    //% block="7"
    Sept = 24,
    //% block="8"
    Huit = 25,
    //% block="9"
    Neuf = 26
}

enum ServoMaqueen {
    //% block="S1"
    S1,
    //% block="S2"
    S2
}

//% color="#E67E22" weight=100 icon="" block="Robot"
//% groups="['Déplacements', 'Capteurs', 'Phares', 'Télécommande', 'Lumières', 'Servomoteurs']"
namespace robot {
    // le robot que le simulateur de robots de MakeCode reconnaît (numéro de la Maqueen dans l'extension microbit-robot)
    const SIM_PRODUIT = 0x325e1e40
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

    // ---------- Moteurs (circuit I2C, adresse 0x10) ----------
    // Pas de valeur initiale ici : ce fichier peut s'exécuter après main.ts
    let carteVerifiee: boolean

    // Écrit dans le circuit (0x10). Le premier ordre sur le vrai robot vérifie qu'il répond (0 : il a répondu). Au
    // démarrage, il s'allume peut-être encore : on réessaie une demi-seconde. Toujours rien : la micro:bit affiche ✘
    // puis le nom du robot qui est vraiment là (le programme a été fait sur la page d'un autre robot : ses blocs
    // parlent à une autre carte), ou « ON ? » si aucune carte ne répond (interrupteur sur OFF, piles vides).
    function envoyer(buf: Buffer): void {
        if (carteVerifiee || enSimulation()) {
            pins.i2cWriteBuffer(0x10, buf)
            return
        }
        carteVerifiee = true
        for (let essai = 0; essai < 10; essai++) {
            if (pins.i2cWriteBuffer(0x10, buf) == 0) return
            basic.pause(50)
        }
        let nom = "ON ?"
        const sonde = pins.createBuffer(1)   // un seul octet (le registre 0) : ne change rien sur la carte qui répond
        const sondeMecanum = pins.createBuffer(2)   // Mecanum V2.0 : registre 0x01 (une roue) à 0, il reste arrêté
        sondeMecanum[0] = 0x01
        if (pins.i2cWriteBuffer(0x30, sondeMecanum) == 0 || pins.i2cWriteBuffer(0x47, sonde) == 0) nom = "MECANUM"
        else if (pins.i2cWriteBuffer(0x43, sonde) == 0) nom = "KEYESTUDIO"
        basic.showIcon(IconNames.No)
        basic.showString(nom, 100)
        basic.showIcon(IconNames.No)
    }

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
        // le réglage des roues : sur le vrai robot seulement (le robot dessiné a deux roues pareilles)
        if (!enSimulation()) vitesse = corriger(cote, vitesse)
        let buf = pins.createBuffer(3)
        buf[0] = 0x00
        if (cote == CoteRobot.Droite) buf[0] = 0x02
        buf[1] = 0
        if (vitesse < 0) buf[1] = 1
        buf[2] = Math.idiv(Math.abs(vitesse) * 255, 100)
        envoyer(buf)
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
    //% blockId=mqfr_regler_gauche block="régler la roue gauche à $pourcentage \\%"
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
    //% blockId=mqfr_regler_droite block="régler la roue droite à $pourcentage \\%"
    //% pourcentage.min=50 pourcentage.max=100 pourcentage.defl=100
    //% group="Déplacements" weight=49
    export function reglerRoueDroite(pourcentage: number): void {
        reglageDroite = Math.constrain(pourcentage, 0, 100)
        regleDroite = true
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
        pins.setPull(DigitalPin.P16, PinPullMode.PullNone)
        pins.onPulsed(DigitalPin.P16, PulseValue.Low, function () {
            impulsion = pins.pulseDuration()
        })
        pins.onPulsed(DigitalPin.P16, PulseValue.High, function () {
            irRecevoir(impulsion + pins.pulseDuration())
        })
    }

    /**
     * Lance ces blocs quand on appuie sur une touche de la télécommande DFRobot de la Maqueen (▲ ▼, |◀◀ ▶|| ▶▶|, chiffres…).
     * @param touche la touche
     */
    //% blockId=mqfr_telecommande block="lorsque la touche $touche de la télécommande est pressée"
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
    //% blockId=mqfr_telecommande_toutes block="lorsqu'une touche de la télécommande est pressée"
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
    //% blockId=mqfr_telecommande_enfoncee block="touche $touche de la télécommande enfoncée"
    //% touche.fieldEditor="gridpicker" touche.fieldOptions.columns=3
    //% group="Télécommande" weight=48 advanced=true
    export function toucheEnfoncee(touche: ToucheTelecommande): boolean {
        demarrerTelecommande()
        return irDernier == touche && input.runningTime() - irQuand < 200
    }

    /**
     * Le code de la dernière touche reçue (-1 si aucune). Affiche-le pour connaître le code d'une touche.
     */
    //% blockId=mqfr_telecommande_code block="code de la touche de la télécommande"
    //% group="Télécommande" weight=47 advanced=true
    export function codeTouche(): number {
        demarrerTelecommande()
        return irDernier
    }

    /**
     * Le code d'une touche, à comparer avec « code de la touche de la télécommande ».
     * @param touche la touche
     */
    //% blockId=mqfr_telecommande_valeur block="code de $touche"
    //% touche.fieldEditor="gridpicker" touche.fieldOptions.columns=3
    //% group="Télécommande" weight=46 advanced=true
    export function valeurTouche(touche: ToucheTelecommande): number {
        return touche
    }

    // ---------- Lumières : les 4 lumières sous le robot (WS2812, broche P15) ----------
    // 3 octets par lumière, dans l'ordre vert, rouge, bleu. Un tiers de la force : les lumières à fond éblouissent et
    // vident la batterie.
    let lumieres: Buffer

    function couleurLumiere(n: number, rouge: number, vert: number, bleu: number): void {
        if (!lumieres) lumieres = pins.createBuffer(4 * 3)
        if (n < 0 || n >= 4) return
        lumieres[3 * n] = Math.idiv(Math.constrain(vert, 0, 255), 3)
        lumieres[3 * n + 1] = Math.idiv(Math.constrain(rouge, 0, 255), 3)
        lumieres[3 * n + 2] = Math.idiv(Math.constrain(bleu, 0, 255), 3)
    }

    function montrerLumieres(): void {
        if (!lumieres) lumieres = pins.createBuffer(4 * 3)
        // le simulateur de MakeCode ne dessine pas ces lumières
        if (enSimulation()) return
        light.sendWS2812Buffer(lumieres, DigitalPin.P15)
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
     * Allume toutes les lumières (les 4 lumières sous le robot) dans une couleur.
     * @param couleur la couleur
     */
    //% blockId=mqfr_lumieres block="lumières $couleur"
    //% group="Lumières" weight=40 advanced=true
    export function lumieresCouleur(couleur: CouleurPhares): void {
        const c = rvb(couleur)
        for (let n = 0; n < 4; n++) couleurLumiere(n, c[0], c[1], c[2])
        montrerLumieres()
    }

    /**
     * Montre une valeur sur les lumières (les 4 lumières sous le robot), comme une jauge : plus la valeur est grande,
     * plus il y a de lumières allumées ; aucune à 0, les 4 à « jusqu'à » et au-dessus. On la voit de loin, même
     * quand le robot roule : par exemple la distance devant, jusqu'à 40 cm.
     * @param valeur la valeur à montrer, par exemple la distance devant
     * @param max la valeur qui allume toutes les lumières, eg: 40
     * @param couleur la couleur des lumières allumées
     */
    //% blockId=mqfr_lumieres_jauge block="montrer $valeur sur les lumières jusqu'à $max en $couleur"
    //% max.defl=40 couleur.defl=CouleurPhares.Vert
    //% inlineInputMode=inline
    //% group="Lumières" weight=39 advanced=true
    export function lumieresJauge(valeur: number, max: number, couleur: CouleurPhares): void {
        const c = rvb(couleur)
        let allumees = 0
        if (max > 0) allumees = Math.constrain(Math.round(valeur * 4 / max), 0, 4)
        else if (valeur > 0) allumees = 4
        for (let n = 0; n < 4; n++) {
            if (n < allumees) couleurLumiere(n, c[0], c[1], c[2])
            else couleurLumiere(n, 0, 0, 0)
        }
        montrerLumieres()
    }

    /**
     * Allume une des lumières (les 4 lumières sous le robot) dans une couleur.
     * @param numero de 1 à 4, eg: 1
     * @param couleur la couleur
     */
    //% blockId=mqfr_lumiere block="lumière n° $numero $couleur"
    //% numero.min=1 numero.max=4 numero.defl=1
    //% group="Lumières" weight=38 advanced=true
    export function lumiereCouleur(numero: number, couleur: CouleurPhares): void {
        const c = rvb(couleur)
        couleurLumiere(Math.round(numero) - 1, c[0], c[1], c[2])
        montrerLumieres()
    }

    /**
     * Allume une des lumières (les 4 lumières sous le robot) : rouge, vert et bleu de 0 à 255.
     * @param numero de 1 à 4, eg: 1
     * @param rouge eg: 255
     * @param vert eg: 0
     * @param bleu eg: 0
     */
    //% blockId=mqfr_lumiere_rvb block="lumière n° $numero rouge $rouge vert $vert bleu $bleu"
    //% numero.min=1 numero.max=4 numero.defl=1
    //% rouge.min=0 rouge.max=255 vert.min=0 vert.max=255 bleu.min=0 bleu.max=255
    //% inlineInputMode=inline
    //% group="Lumières" weight=37 advanced=true
    export function lumiereRVB(numero: number, rouge: number, vert: number, bleu: number): void {
        couleurLumiere(Math.round(numero) - 1, rouge, vert, bleu)
        montrerLumieres()
    }

    /**
     * Allume les lumières (les 4 lumières sous le robot) en arc-en-ciel.
     */
    //% blockId=mqfr_arc_en_ciel block="lumières arc-en-ciel"
    //% group="Lumières" weight=36 advanced=true
    export function arcEnCiel(): void {
        for (let n = 0; n < 4; n++) {
            // teinte de 0 à 300° (du rouge au violet), par parts de 60°
            const t = Math.idiv(n * 300, Math.max(1, 4 - 1))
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
     * Éteint toutes les lumières (les 4 lumières sous le robot).
     */
    //% blockId=mqfr_eteindre_lumieres block="éteindre les lumières"
    //% group="Lumières" weight=35 advanced=true
    export function eteindreLumieres(): void {
        for (let n = 0; n < 4; n++) couleurLumiere(n, 0, 0, 0)
        montrerLumieres()
    }

    // ---------- Servomoteurs (prises S1 et S2 : circuit I2C 0x10, registres 0x14 et 0x15) ----------

    /**
     * Tourne un servomoteur branché sur la prise S1 ou S2 de la Maqueen.
     * @param servo la prise du servomoteur
     * @param angle de 0 à 180°, eg: 90
     */
    //% blockId=mqfr_servo block="servomoteur $servo angle $angle °"
    //% angle.min=0 angle.max=180 angle.defl=90
    //% group="Servomoteurs" weight=30 advanced=true
    export function servo(servo: ServoMaqueen, angle: number): void {
        let buf = pins.createBuffer(2)
        buf[0] = 0x14
        if (servo == ServoMaqueen.S2) buf[0] = 0x15
        buf[1] = Math.constrain(Math.round(angle), 0, 180)
        envoyer(buf)
    }
}
