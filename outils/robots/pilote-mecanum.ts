/**
 * Blocs du robot Mecanum de Keyestudio (4WD Mecanum Robot Car pour micro:bit), ses deux versions, qui se ressemblent :
 *   V1   : KS4031 / KS4032 (circuit PCA9685 et deux TB6612FNG pour les moteurs)
 *   V2.0 : KS4034 / KS4035 (microcontrôleur STC8G pour les moteurs)
 * Le pilote reconnaît tout seul la version, au premier bloc Robot (voir « La version du robot » plus bas).
 * Mêmes blocs Robot que les autres robots (un programme écrit pour l'un se lit de la même façon sur l'autre), plus
 * ce que permettent ses quatre roues Mecanum : glisser sur le côté, aller en diagonale, chaque roue à part.
 * Tout le pilote est dans ce fichier : aucune extension à ajouter.
 *
 * Branchements du robot (micro:bit), repris des extensions officielles Keyestudio (mecanum_robot pour la V1,
 * mecanum_robot_v2 pour la V2.0) et de leur documentation :
 *   moteurs           : V2.0 : STC8G en I2C (adresse 0x30), deux registres par roue (valeur 0 à 255) :
 *                       avant gauche 0x03 et 0x04, arrière gauche 0x07 et 0x08, avant droite 0x01 et 0x02,
 *                       arrière droite 0x05 et 0x06 ; en avant : le premier à 0, la vitesse dans le second ;
 *                       en arrière : la vitesse dans le premier, le second à 0
 *                       V1 : PCA9685 en I2C (adresse 0x47, 50 Hz), trois voies par roue : la vitesse (0 à 4095), puis
 *                       les deux entrées du TB6612FNG : avant droite 0 (1, 2), avant gauche 5 (3, 4), arrière droite 6
 *                       (7, 8), arrière gauche 11 (9, 10) ; en avant : 4095 sur 1, 3, 7, 9 et 0 sur l'autre entrée ;
 *                       en arrière : l'inverse
 *   phares            : les deux lumières à sept couleurs, à l'avant ; elles changent de couleur toutes seules
 *                       V2.0 : registres 0x09 (gauche) et 0x0a (droite) du STC8G, 255 allumée, 0 éteinte
 *                       V1 : voies 12 (gauche) et 13 (droite) du PCA9685, 4095 allumée, 0 éteinte
 *   ultrason          : Trig P15, Echo P16
 *   capteurs de sol   : 1 sur le noir ; V2.0 : gauche P3, milieu P4, droite P10 (des broches de l'écran de la micro:bit) ;
 *                       V1 : gauche P1, droite P2, pas de capteur au milieu
 *   4 lumières RVB    : sous le robot (WS2812) ; V2.0 : P7, une broche de l'écran, qui s'éteint pour de bon dès qu'on
 *                       s'en sert ; V1 : P8
 *   télécommande      : récepteur infrarouge P9 (télécommande Keyestudio, signal NEC)
 *   servomoteur       : P14
 *   son               : blocs Musique de MakeCode
 *   pas de capteur d'obstacle infrarouge : le bloc « obstacle » utilise l'ultrason (moins de 6 cm), comme sur la Maqueen
 * Dans le simulateur de MakeCode, un robot dessiné apparaît sous la micro:bit (voir « Dans le simulateur » plus bas) :
 * il roule et tourne, mais ne sait pas glisser sur le côté (il reste sur place).
 * Sur le vrai robot, si aucune carte des moteurs ne répond, la micro:bit affiche ✘ puis le nom du robot qui est
 * vraiment là (KEYESTUDIO, MAQUEEN : le programme a été fait pour un autre robot) ou « ON ? » (voir version()).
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

// les quatre roues Mecanum
enum RoueMecanum {
    //% block="avant gauche"
    AvantGauche = 0,
    //% block="arrière gauche"
    ArriereGauche = 1,
    //% block="avant droite"
    AvantDroite = 2,
    //% block="arrière droite"
    ArriereDroite = 3
}

// les quatre diagonales
enum DiagonaleRobot {
    //% block="avant gauche"
    AvantGauche = 0,
    //% block="avant droite"
    AvantDroite = 1,
    //% block="arrière gauche"
    ArriereGauche = 2,
    //% block="arrière droite"
    ArriereDroite = 3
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

//% color="#E67E22" weight=100 icon="" block="Robot"
//% groups="['Déplacements', 'Roues Mecanum', 'Capteurs', 'Phares', 'Télécommande', 'Lumières', 'Servomoteur']"
namespace robot {
    // le robot que le simulateur de robots de MakeCode reconnaît : il n'a pas de robot à roues Mecanum, on prend
    // celui du KS0426 (le petit robot Keyestudio), qui roule et tourne de la même façon
    const SIM_PRODUIT = 0x3c767e02
    // les évènements de la télécommande (numéro libre)
    const EV_TELECOMMANDE = 0x5250

    // ---------- Dans le simulateur de MakeCode : le robot dessiné sous la micro:bit ----------
    // MakeCode a un simulateur de robots (canal « robot », celui de l'extension microbit-robot de Microsoft) : il dessine
    // le robot sur un tapis (gris clair, une ligne noire, des caisses à pousser). Les blocs lui envoient la vitesse des
    // roues et la couleur des phares ; il renvoie ce que voient les capteurs de sol (1023 sur la ligne noire, 0 sur le
    // tapis) et l'ultrason (en cm). « shim=TD_NOOP » : ces fonctions ne marchent que dans le simulateur, elles
    // n'existent pas dans le programme envoyé au robot.
    // Pas de valeur initiale ici : ce fichier peut s'exécuter après main.ts
    let simId: string
    let simGauche: number
    let simDroite: number
    let simCouleur: number
    let simCapteurs: number        // 1 : capteurs de sol, 2 : ultrason
    let simSol: number[]           // les 5 capteurs de sol du simulateur ; on lit 1 (gauche), 2 (milieu) et 3 (droite)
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

    // le robot dessiné n'a que deux roues : chacune prend la moyenne des deux roues de son côté (le robot qui glisse sur
    // le côté a, de chaque côté, une roue qui avance et une qui recule : il reste sur place)
    //% shim=TD_NOOP
    function simRoues(gauche: number, droite: number): void {
        simGauche = gauche
        simDroite = droite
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

    // ce que voit un capteur de sol dans le simulateur (1 : gauche, 2 : milieu, 3 : droite) ; avant la première
    // réponse : du noir (le robot est sur le tatami)
    function simSolNoir(n: number): boolean {
        simCapteur(1)
        if (!simSol || simSol.length < 4) return true
        return simSol[n] > 200
    }

    // la distance dans le simulateur ; rien devant (ou pas encore de réponse) : 400
    function simDistanceCm(): number {
        simCapteur(2)
        if (!(simDistance >= 0)) return 400
        return Math.min(400, Math.round(simDistance))
    }

    // ---------- L'écran de la micro:bit ----------
    // V2.0 : les capteurs de sol (P3, P4, P10) et les 4 lumières (P7) sont branchés sur des broches de l'écran. Pour lire un
    // capteur de sol, on éteint l'écran le temps de la lecture, puis on le rallume (l'image reste). Les lumières, elles,
    // prendraient les impulsions de l'écran pour des couleurs : dès qu'on s'en sert, l'écran s'éteint pour de bon.
    // Pas de valeur initiale ici : ce fichier peut s'exécuter après main.ts
    let ecranCoupe: boolean

    function couperEcran(): void {
        if (ecranCoupe) return
        ecranCoupe = true
        led.enable(false)
    }

    // lit une broche partagée avec l'écran (capteur de sol)
    function lireBrocheEcran(broche: DigitalPin): number {
        if (!ecranCoupe) led.enable(false)
        pins.setPull(broche, PinPullMode.PullNone)
        const v = pins.digitalReadPin(broche)
        if (!ecranCoupe) led.enable(true)
        return v
    }

    // lit une broche qui n'est pas celle de l'écran (capteur de sol de la V1)
    function lireBroche(broche: DigitalPin): number {
        pins.setPull(broche, PinPullMode.PullNone)
        return pins.digitalReadPin(broche)
    }

    // ---------- La version du robot : V1 (KS4031/KS4032) ou V2.0 (KS4034/KS4035) ----------
    // Les deux versions se ressemblent, pas leurs moteurs (voir en haut du fichier). Le premier bloc Robot, sur le vrai
    // robot, cherche quelle carte répond en I2C (0 : elle a répondu) : 0x30 (V2.0) ou 0x47 (V1). Au démarrage, elle
    // s'allume peut-être encore : on réessaie une demi-seconde. Aucune ne répond : la micro:bit affiche ✘ puis le nom du
    // robot qui est vraiment là (le programme a été fait sur la page d'un autre robot : ses blocs parlent à une autre
    // carte), ou « ON ? » (interrupteur sur OFF, batteries vides) ; le pilote fait alors comme pour la V2.0.
    // Pas de valeur initiale ici : ce fichier peut s'exécuter après main.ts
    let versionRobot: number       // 1 ou 2 (rien : pas encore cherchée)

    function version(): number {
        if (versionRobot) return versionRobot
        versionRobot = 2
        if (enSimulation()) return 2
        const sondeV2 = pins.createBuffer(2)       // registre 0x01 (roue avant droite) à 0 : le robot reste arrêté
        sondeV2[0] = 0x01
        const sonde = pins.createBuffer(1)         // un seul octet (le registre 0) : ne change rien
        for (let essai = 0; essai < 10; essai++) {
            if (pins.i2cWriteBuffer(0x30, sondeV2) == 0) return 2
            if (pins.i2cWriteBuffer(0x47, sonde) == 0) {
                versionRobot = 1
                return 1
            }
            basic.pause(50)
        }
        let nom = "ON ?"
        if (pins.i2cWriteBuffer(0x43, sonde) == 0) nom = "KEYESTUDIO"
        else if (pins.i2cWriteBuffer(0x10, sonde) == 0) nom = "MAQUEEN"
        if (!ecranCoupe) {
            basic.showIcon(IconNames.No)
            basic.showString(nom, 100)
            basic.showIcon(IconNames.No)
        }
        return 2
    }

    // ---------- V2.0 : les moteurs et les phares passent par le STC8G (adresse I2C 0x30) ----------
    function ecrire(registre: number, valeur: number): void {
        let buf = pins.createBuffer(2)
        buf[0] = registre
        buf[1] = valeur
        pins.i2cWriteBuffer(0x30, buf)
    }

    // ---------- V1 : les moteurs et les phares passent par le PCA9685 (adresse I2C 0x47, 50 Hz) ----------
    // Pas de valeur initiale ici : ce fichier peut s'exécuter après main.ts
    let pcaPret: boolean

    function pcaRegistre(registre: number, valeur: number): void {
        let buf = pins.createBuffer(2)
        buf[0] = registre
        buf[1] = valeur
        pins.i2cWriteBuffer(0x47, buf)
    }

    // une voie du PCA9685, de 0 à 4095
    function pcaVoie(voie: number, valeur: number): void {
        if (!pcaPret) demarrerPca()
        let buf = pins.createBuffer(5)
        buf[0] = 0x06 + 4 * voie
        buf[1] = 0
        buf[2] = 0
        buf[3] = valeur & 0xff
        buf[4] = (valeur >> 8) & 0xff
        pins.i2cWriteBuffer(0x47, buf)
    }

    // comme init_PCA9685 de l'extension officielle : 50 Hz, voies 0 à 13 à 0 (roues arrêtées, phares éteints)
    function demarrerPca(): void {
        pcaPret = true
        pcaRegistre(0x00, 0x00)
        pins.i2cWriteNumber(0x47, 0x00, NumberFormat.UInt8BE)
        const ancien = pins.i2cReadNumber(0x47, NumberFormat.UInt8BE)
        pcaRegistre(0x00, (ancien & 0x7f) | 0x10)       // en veille, le temps de changer la fréquence
        pcaRegistre(0xfe, 121)                           // 25 MHz / 4096 / 50 Hz - 1
        pcaRegistre(0x00, ancien)
        control.waitMicros(5000)
        pcaRegistre(0x00, ancien | 0xa1)
        for (let voie = 0; voie < 14; voie++) pcaVoie(voie, 0)
    }

    // une roue, de -100 à 100 % (négatif : la roue tourne en arrière) ; l'entrée ou le registre qui doit être à 0 est
    // écrit en premier. Les tables suivent l'ordre de RoueMecanum (avant gauche, arrière gauche, avant droite, arrière droite).
    function ecrireRoue(roue: RoueMecanum, vitesse: number): void {
        vitesse = Math.constrain(Math.round(vitesse), -100, 100)
        if (version() == 1) {
            // V1 : [voie de la vitesse, entrée « en avant », entrée « en arrière »] du PCA9685 ; 0 : les deux entrées à 0
            const voies = hex`0503040b090a000102060708`
            const i = 3 * roue
            if (vitesse > 0) {
                pcaVoie(voies[i + 2], 0)
                pcaVoie(voies[i + 1], 4095)
            } else {
                pcaVoie(voies[i + 1], 0)
                pcaVoie(voies[i + 2], vitesse < 0 ? 4095 : 0)
            }
            pcaVoie(voies[i], Math.idiv(Math.abs(vitesse) * 4095, 100))
            return
        }
        // V2.0 : [registre « en arrière », registre « en avant »] du STC8G
        const registres = hex`0304070801020506`
        const arriere = registres[2 * roue]
        const avant = registres[2 * roue + 1]
        const v = Math.idiv(Math.abs(vitesse) * 255, 100)
        if (vitesse >= 0) {
            ecrire(arriere, 0)
            ecrire(avant, v)
        } else {
            ecrire(avant, 0)
            ecrire(arriere, v)
        }
    }

    // la vitesse demandée à chaque roue (avant le réglage), de -100 à 100 %
    // Pas de valeur initiale ici : ce fichier peut s'exécuter après main.ts
    let vAvantGauche: number
    let vArriereGauche: number
    let vAvantDroite: number
    let vArriereDroite: number

    // les quatre roues d'un coup ; le réglage des roues : sur le vrai robot seulement (le robot dessiné a ses roues pareilles)
    function quatreRoues(avantGauche: number, arriereGauche: number, avantDroite: number, arriereDroite: number): void {
        vAvantGauche = Math.constrain(Math.round(avantGauche), -100, 100)
        vArriereGauche = Math.constrain(Math.round(arriereGauche), -100, 100)
        vAvantDroite = Math.constrain(Math.round(avantDroite), -100, 100)
        vArriereDroite = Math.constrain(Math.round(arriereDroite), -100, 100)
        if (enSimulation()) {
            ecrireRoue(RoueMecanum.AvantGauche, vAvantGauche)
            ecrireRoue(RoueMecanum.ArriereGauche, vArriereGauche)
            ecrireRoue(RoueMecanum.AvantDroite, vAvantDroite)
            ecrireRoue(RoueMecanum.ArriereDroite, vArriereDroite)
        } else {
            ecrireRoue(RoueMecanum.AvantGauche, corriger(CoteRobot.Gauche, vAvantGauche))
            ecrireRoue(RoueMecanum.ArriereGauche, corriger(CoteRobot.Gauche, vArriereGauche))
            ecrireRoue(RoueMecanum.AvantDroite, corriger(CoteRobot.Droite, vAvantDroite))
            ecrireRoue(RoueMecanum.ArriereDroite, corriger(CoteRobot.Droite, vArriereDroite))
        }
        simRoues(Math.idiv(vAvantGauche + vArriereGauche, 2), Math.idiv(vAvantDroite + vArriereDroite, 2))
    }

    // ---------- Déplacements ----------

    /**
     * Fait tourner les deux roues d'un côté. Vitesse négative = marche arrière.
     * @param cote les roues de gauche ou de droite
     * @param vitesse de -100 à 100 %, eg: 50
     */
    //% blockId=ks4034_moteur block="roues de $cote vitesse $vitesse \\%"
    //% vitesse.min=-100 vitesse.max=100 vitesse.defl=50
    //% group="Déplacements" weight=60
    export function moteur(cote: CoteRobot, vitesse: number): void {
        if (cote == CoteRobot.Droite) {
            quatreRoues(vAvantGauche || 0, vArriereGauche || 0, vitesse, vitesse)
        } else {
            quatreRoues(vitesse, vitesse, vAvantDroite || 0, vArriereDroite || 0)
        }
    }

    /**
     * Commande les roues de gauche et celles de droite en même temps. Vitesse négative = marche arrière.
     * @param gauche vitesse des roues de gauche en %, eg: 50
     * @param droite vitesse des roues de droite en %, eg: 50
     */
    //% blockId=ks4034_roues block="roues gauche $gauche \\% droite $droite \\%"
    //% gauche.min=-100 gauche.max=100 gauche.defl=50
    //% droite.min=-100 droite.max=100 droite.defl=50
    //% inlineInputMode=inline
    //% group="Déplacements" weight=70
    export function roues(gauche: number, droite: number): void {
        quatreRoues(gauche, gauche, droite, droite)
    }

    /**
     * Fait avancer le robot tout droit.
     * @param vitesse de 0 à 100 %, eg: 50
     */
    //% blockId=ks4034_avancer block="avancer vitesse $vitesse \\%"
    //% vitesse.min=0 vitesse.max=100 vitesse.defl=50
    //% group="Déplacements" weight=100
    export function avancer(vitesse: number): void {
        roues(vitesse, vitesse)
    }

    /**
     * Fait reculer le robot tout droit.
     * @param vitesse de 0 à 100 %, eg: 50
     */
    //% blockId=ks4034_reculer block="reculer vitesse $vitesse \\%"
    //% vitesse.min=0 vitesse.max=100 vitesse.defl=50
    //% group="Déplacements" weight=95
    export function reculer(vitesse: number): void {
        roues(-vitesse, -vitesse)
    }

    /**
     * Fait tourner le robot sur place (les roues d'un côté avancent, celles de l'autre reculent).
     * @param cote sens du virage
     * @param vitesse de 0 à 100 %, eg: 40
     */
    //% blockId=ks4034_tourner block="tourner à $cote vitesse $vitesse \\%"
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
     * Fait glisser le robot sur le côté, sans tourner : il garde l'avant face au même endroit (roues Mecanum).
     * @param cote vers la gauche ou vers la droite
     * @param vitesse de 0 à 100 %, eg: 50
     */
    //% blockId=ks4034_glisser block="glisser à $cote vitesse $vitesse \\%"
    //% vitesse.min=0 vitesse.max=100 vitesse.defl=50
    //% group="Déplacements" weight=88
    export function glisser(cote: CoteRobot, vitesse: number): void {
        if (cote == CoteRobot.Gauche) {
            rouler(0, -vitesse, 0)
        } else {
            rouler(0, vitesse, 0)
        }
    }

    /**
     * Fait aller le robot en diagonale, sans tourner : deux roues tournent, les deux autres s'arrêtent (roues Mecanum).
     * @param direction la diagonale
     * @param vitesse de 0 à 100 %, eg: 50
     */
    //% blockId=ks4034_diagonale block="diagonale $direction vitesse $vitesse \\%"
    //% vitesse.min=0 vitesse.max=100 vitesse.defl=50
    //% group="Déplacements" weight=87
    export function diagonale(direction: DiagonaleRobot, vitesse: number): void {
        vitesse = Math.constrain(vitesse, 0, 100)
        if (direction == DiagonaleRobot.AvantGauche) {
            quatreRoues(0, vitesse, vitesse, 0)
        } else if (direction == DiagonaleRobot.AvantDroite) {
            quatreRoues(vitesse, 0, 0, vitesse)
        } else if (direction == DiagonaleRobot.ArriereGauche) {
            quatreRoues(-vitesse, 0, 0, -vitesse)
        } else {
            quatreRoues(0, -vitesse, -vitesse, 0)
        }
    }

    /**
     * Arrête les quatre roues.
     */
    //% blockId=ks4034_arreter block="arrêter le robot"
    //% group="Déplacements" weight=85
    export function arreter(): void {
        quatreRoues(0, 0, 0, 0)
    }

    // ---------- Roues Mecanum ----------

    /**
     * Fait tourner une seule roue ; les autres gardent leur vitesse. Vitesse négative = marche arrière.
     * @param roue la roue
     * @param vitesse de -100 à 100 %, eg: 50
     */
    //% blockId=ks4034_roue block="roue $roue vitesse $vitesse \\%"
    //% vitesse.min=-100 vitesse.max=100 vitesse.defl=50
    //% group="Roues Mecanum" weight=45 advanced=true
    export function roueMecanum(roue: RoueMecanum, vitesse: number): void {
        let ag = vAvantGauche || 0
        let arg = vArriereGauche || 0
        let ad = vAvantDroite || 0
        let ard = vArriereDroite || 0
        if (roue == RoueMecanum.AvantGauche) ag = vitesse
        else if (roue == RoueMecanum.ArriereGauche) arg = vitesse
        else if (roue == RoueMecanum.AvantDroite) ad = vitesse
        else ard = vitesse
        quatreRoues(ag, arg, ad, ard)
    }

    /**
     * Mélange les trois mouvements des roues Mecanum : avancer (négatif : reculer), glisser vers la droite (négatif :
     * vers la gauche) et tourner vers la droite (négatif : vers la gauche). Par exemple avant 50, droite 50,
     * rotation 0 : le robot part en diagonale ; avant 50, droite 0, rotation 20 : il avance en virant à droite.
     * @param avant de -100 à 100 %, eg: 50
     * @param droite de -100 à 100 %, eg: 0
     * @param rotation de -100 à 100 %, eg: 0
     */
    //% blockId=ks4034_rouler block="rouler avant $avant \\% droite $droite \\% rotation $rotation \\%"
    //% avant.min=-100 avant.max=100 avant.defl=50
    //% droite.min=-100 droite.max=100 droite.defl=0
    //% rotation.min=-100 rotation.max=100 rotation.defl=0
    //% inlineInputMode=inline
    //% group="Roues Mecanum" weight=44 advanced=true
    export function rouler(avant: number, droite: number, rotation: number): void {
        let ag = avant + droite + rotation
        let arg = avant - droite + rotation
        let ad = avant - droite - rotation
        let ard = avant + droite - rotation
        // une roue au-delà de 100 % : on ralentit les quatre d'autant, pour garder la direction
        const plus = Math.max(Math.max(Math.abs(ag), Math.abs(arg)), Math.max(Math.abs(ad), Math.abs(ard)))
        if (plus > 100) {
            ag = ag * 100 / plus
            arg = arg * 100 / plus
            ad = ad * 100 / plus
            ard = ard * 100 / plus
        }
        quatreRoues(ag, arg, ad, ard)
    }

    // ---------- Réglage des roues ----------
    // Deux moteurs ne tournent jamais tout à fait à la même vitesse : le robot tourne un peu en avançant. On ralentit le
    // côté le plus rapide ; tous les blocs de déplacement en tiennent compte. Seulement sur le vrai robot : le robot
    // dessiné du simulateur a ses roues pareilles.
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
     * Ralentit les roues de gauche quand elles vont plus vite que celles de droite (le robot tourne vers la droite en
     * avançant). Tous les blocs de déplacement en tiennent compte. À placer dans « au démarrage ».
     * @param pourcentage de 50 à 100 %, eg: 100
     */
    //% blockId=ks4034_regler_gauche block="régler la roue gauche à $pourcentage \\%"
    //% pourcentage.min=50 pourcentage.max=100 pourcentage.defl=100
    //% group="Déplacements" weight=50
    export function reglerRoueGauche(pourcentage: number): void {
        reglageGauche = Math.constrain(pourcentage, 0, 100)
        regleGauche = true
    }

    /**
     * Ralentit les roues de droite quand elles vont plus vite que celles de gauche (le robot tourne vers la gauche en
     * avançant). Tous les blocs de déplacement en tiennent compte. À placer dans « au démarrage ».
     * @param pourcentage de 50 à 100 %, eg: 100
     */
    //% blockId=ks4034_regler_droite block="régler la roue droite à $pourcentage \\%"
    //% pourcentage.min=50 pourcentage.max=100 pourcentage.defl=100
    //% group="Déplacements" weight=49
    export function reglerRoueDroite(pourcentage: number): void {
        reglageDroite = Math.constrain(pourcentage, 0, 100)
        regleDroite = true
    }

    // ---------- Capteurs ----------

    // une mesure de l'ultrason, en µs (0 : pas d'écho)
    function mesure(): number {
        pins.digitalWritePin(DigitalPin.P15, 0)
        control.waitMicros(2)
        pins.digitalWritePin(DigitalPin.P15, 1)
        control.waitMicros(10)
        pins.digitalWritePin(DigitalPin.P15, 0)
        return pins.pulseIn(DigitalPin.P16, PulseValue.High, 25000)
    }

    /**
     * Distance mesurée par le capteur à ultrasons (les deux « yeux » à l'avant), en cm (400 si rien devant).
     */
    //% blockId=ks4034_distance block="distance devant (cm)"
    //% group="Capteurs" weight=100
    export function distance(): number {
        if (enSimulation()) return simDistanceCm()
        const duree = mesure()
        if (duree <= 0) return 400
        // la mesure de durée de la micro:bit V1 est faussée : correction du fabricant
        let diviseur = 58
        if (control.hardwareVersion() == "1") diviseur = 40
        return Math.min(400, Math.round(duree / diviseur))
    }

    /**
     * Vrai si le capteur à ultrasons répond. Faux : il n'est pas alimenté ou pas branché (allume le robot, interrupteur
     * sur ON, batteries chargées ; vérifie son câble). « distance devant » rend alors 400, comme s'il n'y avait rien devant.
     */
    //% blockId=ks4034_ultrason_repond block="le capteur de distance répond"
    //% group="Capteurs" weight=99
    export function capteurDistanceRepond(): boolean {
        if (enSimulation()) return true
        // un écho est en cours (celui de la mesure d'avant) : le capteur marche
        if (pins.digitalReadPin(DigitalPin.P16) == 1) return true
        pins.digitalWritePin(DigitalPin.P15, 0)
        control.waitMicros(2)
        pins.digitalWritePin(DigitalPin.P15, 1)
        control.waitMicros(10)
        pins.digitalWritePin(DigitalPin.P15, 0)
        // un capteur qui marche lève l'écho moins d'1 ms après l'impulsion, même s'il n'y a rien devant
        // control.micros() repart de 0 toutes les 18 min environ (2^30 µs) : « & 0x3fffffff » garde le bon écart
        const debut = control.micros()
        while (((control.micros() - debut) & 0x3fffffff) < 5000) {
            if (pins.digitalReadPin(DigitalPin.P16) == 1) return true
        }
        return false
    }

    /**
     * Vrai si un obstacle est collé devant le robot.
     * Ce robot n'a pas de capteur d'obstacle infrarouge : ce bloc utilise l'ultrason (moins de 6 cm), pour les deux côtés.
     * @param cote côté à regarder
     */
    //% blockId=ks4034_obstacle block="obstacle à $cote"
    //% group="Capteurs" weight=90
    export function obstacle(cote: CoteRobot): boolean {
        return distance() < 6
    }

    /**
     * Vrai si le capteur de sol de gauche ou de droite (sous l'avant du robot) voit du noir.
     * @param cote capteur à lire
     */
    //% blockId=ks4034_ligne block="sol noir à $cote"
    //% group="Capteurs" weight=80
    export function ligne(cote: CoteRobot): boolean {
        if (enSimulation()) return simSolNoir(cote == CoteRobot.Droite ? 3 : 1)
        if (version() == 1) return lireBroche(cote == CoteRobot.Droite ? DigitalPin.P2 : DigitalPin.P1) == 1
        let broche = DigitalPin.P3
        if (cote == CoteRobot.Droite) broche = DigitalPin.P10
        return lireBrocheEcran(broche) == 1
    }

    /**
     * Vrai si le capteur de sol de gauche ou de droite (sous l'avant du robot) voit du blanc,
     * par exemple le bord blanc du tatami.
     * @param cote capteur à lire
     */
    //% blockId=ks4034_sol_blanc block="sol blanc à $cote"
    //% group="Capteurs" weight=79
    export function solBlanc(cote: CoteRobot): boolean {
        return !ligne(cote)
    }

    /**
     * Vrai si le capteur de sol du milieu (sous l'avant du robot, entre les deux autres) voit du noir :
     * pour suivre une ligne noire. Le Mecanum V1 n'a pas de capteur au milieu : toujours faux.
     */
    //% blockId=ks4034_ligne_milieu block="sol noir au milieu"
    //% group="Capteurs" weight=78
    export function ligneMilieu(): boolean {
        if (enSimulation()) return simSolNoir(2)
        if (version() == 1) return false
        return lireBrocheEcran(DigitalPin.P4) == 1
    }

    /**
     * Luminosité mesurée par l'écran de la micro:bit (0 à 255). Sur le Mecanum V2.0, une fois les 4 lumières du robot
     * allumées, l'écran est éteint pour de bon : la luminosité ne se mesure plus.
     */
    //% blockId=ks4034_luminosite block="luminosité"
    //% group="Capteurs" weight=70
    export function luminosite(): number {
        return input.lightLevel()
    }

    // ---------- Phares : les deux lumières à sept couleurs, à l'avant ----------
    // V2.0 : registres 0x09 et 0x0a du STC8G ; V1 : voies 12 et 13 du PCA9685

    function ecrirePhare(cote: CoteRobot, allume: boolean): void {
        if (version() == 1) {
            pcaVoie(cote == CoteRobot.Droite ? 13 : 12, allume ? 4095 : 0)
            return
        }
        let registre = 0x09
        if (cote == CoteRobot.Droite) registre = 0x0a
        ecrire(registre, allume ? 255 : 0)
    }

    /**
     * Allume les deux phares avant. Ils changent de couleur tout seuls (sept couleurs) : ils s'allument dès qu'une des
     * trois couleurs n'est pas à 0.
     * @param rouge eg: 255
     * @param vert eg: 0
     * @param bleu eg: 0
     */
    //% blockId=ks4034_phares_rvb block="phares rouge $rouge vert $vert bleu $bleu"
    //% rouge.min=0 rouge.max=255 vert.min=0 vert.max=255 bleu.min=0 bleu.max=255
    //% inlineInputMode=inline
    //% group="Phares" weight=90
    export function pharesRVB(rouge: number, vert: number, bleu: number): void {
        const allume = rouge > 0 || vert > 0 || bleu > 0
        ecrirePhare(CoteRobot.Gauche, allume)
        ecrirePhare(CoteRobot.Droite, allume)
        simPhares(allume ? 0xffffff : 0)
    }

    /**
     * Allume les deux phares avant. Ils changent de couleur tout seuls (sept couleurs) :
     * toutes les couleurs les allument, « éteints » les éteint.
     * @param couleur couleur des phares
     */
    //% blockId=ks4034_phares block="phares $couleur"
    //% group="Phares" weight=100
    export function phares(couleur: CouleurPhares): void {
        if (couleur == CouleurPhares.Eteints) {
            pharesRVB(0, 0, 0)
        } else {
            pharesRVB(255, 255, 255)
        }
    }

    /**
     * Allume ou éteint un seul phare (à gauche ou à droite). Il change de couleur tout seul :
     * toutes les couleurs l'allument, « éteints » l'éteint.
     * @param cote le phare
     * @param couleur couleur du phare
     */
    //% blockId=ks4034_phare block="phare à $cote $couleur"
    //% group="Phares" weight=95
    export function phare(cote: CoteRobot, couleur: CouleurPhares): void {
        ecrirePhare(cote, couleur != CouleurPhares.Eteints)
    }

    // ---------- Télécommande (récepteur infrarouge P9) ----------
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
        // sur la micro:bit V1, P9 est aussi une broche de l'écran
        if (control.hardwareVersion() == "1" && !enSimulation()) couperEcran()
        let impulsion = 0
        pins.setPull(DigitalPin.P9, PinPullMode.PullUp)
        pins.onPulsed(DigitalPin.P9, PulseValue.Low, function () {
            impulsion = pins.pulseDuration()
        })
        pins.onPulsed(DigitalPin.P9, PulseValue.High, function () {
            irRecevoir(impulsion + pins.pulseDuration())
        })
    }

    /**
     * Lance ces blocs quand on appuie sur une touche de la télécommande Keyestudio (flèches, OK, chiffres, * et #).
     * @param touche la touche
     */
    //% blockId=ks4034_telecommande block="lorsque la touche $touche de la télécommande est pressée"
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
    //% blockId=ks4034_telecommande_toutes block="lorsqu'une touche de la télécommande est pressée"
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
    //% blockId=ks4034_telecommande_enfoncee block="touche $touche de la télécommande enfoncée"
    //% touche.fieldEditor="gridpicker" touche.fieldOptions.columns=3
    //% group="Télécommande" weight=48 advanced=true
    export function toucheEnfoncee(touche: ToucheTelecommande): boolean {
        demarrerTelecommande()
        return irDernier == touche && input.runningTime() - irQuand < 200
    }

    /**
     * Le code de la dernière touche reçue (-1 si aucune). Affiche-le pour connaître le code d'une touche.
     */
    //% blockId=ks4034_telecommande_code block="code de la touche de la télécommande"
    //% group="Télécommande" weight=47 advanced=true
    export function codeTouche(): number {
        demarrerTelecommande()
        return irDernier
    }

    /**
     * Le code d'une touche, à comparer avec « code de la touche de la télécommande ».
     * @param touche la touche
     */
    //% blockId=ks4034_telecommande_valeur block="code de $touche"
    //% touche.fieldEditor="gridpicker" touche.fieldOptions.columns=3
    //% group="Télécommande" weight=46 advanced=true
    export function valeurTouche(touche: ToucheTelecommande): number {
        return touche
    }

    // ---------- Lumières : les 4 lumières sous le robot (WS2812, broche P7 sur la V2.0, P8 sur la V1) ----------
    // 3 octets par lumière, dans l'ordre vert, rouge, bleu. Un tiers de la force : les lumières à fond éblouissent et
    // vident la batterie. V2.0 : P7 est une broche de l'écran : l'écran s'éteint pour de bon (voir « L'écran » plus haut).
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
        // le simulateur de MakeCode ne dessine pas ces lumières (et l'écran dessiné reste allumé)
        if (enSimulation()) return
        if (version() == 1) {
            light.sendWS2812Buffer(lumieres, DigitalPin.P8)
            return
        }
        couperEcran()
        light.sendWS2812Buffer(lumieres, DigitalPin.P7)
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
     * Attention, sur le Mecanum V2.0 : l'écran de la micro:bit s'éteint pour de bon (les lumières utilisent une de ses broches).
     * @param couleur la couleur
     */
    //% blockId=ks4034_lumieres block="lumières $couleur"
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
     * Attention, sur le Mecanum V2.0 : l'écran de la micro:bit s'éteint pour de bon (les lumières utilisent une de ses broches).
     * @param valeur la valeur à montrer, par exemple la distance devant
     * @param max la valeur qui allume toutes les lumières, eg: 40
     * @param couleur la couleur des lumières allumées
     */
    //% blockId=ks4034_lumieres_jauge block="montrer $valeur sur les lumières jusqu'à $max en $couleur"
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
     * Attention, sur le Mecanum V2.0 : l'écran de la micro:bit s'éteint pour de bon (les lumières utilisent une de ses broches).
     * @param numero de 1 à 4, eg: 1
     * @param couleur la couleur
     */
    //% blockId=ks4034_lumiere block="lumière n° $numero $couleur"
    //% numero.min=1 numero.max=4 numero.defl=1
    //% group="Lumières" weight=38 advanced=true
    export function lumiereCouleur(numero: number, couleur: CouleurPhares): void {
        const c = rvb(couleur)
        couleurLumiere(Math.round(numero) - 1, c[0], c[1], c[2])
        montrerLumieres()
    }

    /**
     * Allume une des lumières (les 4 lumières sous le robot) : rouge, vert et bleu de 0 à 255.
     * Attention, sur le Mecanum V2.0 : l'écran de la micro:bit s'éteint pour de bon (les lumières utilisent une de ses broches).
     * @param numero de 1 à 4, eg: 1
     * @param rouge eg: 255
     * @param vert eg: 0
     * @param bleu eg: 0
     */
    //% blockId=ks4034_lumiere_rvb block="lumière n° $numero rouge $rouge vert $vert bleu $bleu"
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
     * Attention, sur le Mecanum V2.0 : l'écran de la micro:bit s'éteint pour de bon (les lumières utilisent une de ses broches).
     */
    //% blockId=ks4034_arc_en_ciel block="lumières arc-en-ciel"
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
     * Éteint toutes les lumières (les 4 lumières sous le robot). L'écran de la micro:bit reste éteint.
     */
    //% blockId=ks4034_eteindre_lumieres block="éteindre les lumières"
    //% group="Lumières" weight=35 advanced=true
    export function eteindreLumieres(): void {
        for (let n = 0; n < 4; n++) couleurLumiere(n, 0, 0, 0)
        montrerLumieres()
    }

    // ---------- Servomoteur (broche P14) ----------

    /**
     * Tourne le servomoteur du robot (branché sur la broche P14), celui sur lequel est posé l'ultrason :
     * 90° il regarde devant, 0° et 180° sur les côtés. Attends environ 300 ms qu'il arrive avant de mesurer la distance.
     * @param angle de 0 à 180°, eg: 90
     */
    //% blockId=ks4034_servo block="servomoteur angle $angle °"
    //% angle.min=0 angle.max=180 angle.defl=90
    //% group="Servomoteur" weight=30
    export function servo(angle: number): void {
        pins.servoWritePin(AnalogPin.P14, Math.constrain(Math.round(angle), 0, 180))
    }
}
