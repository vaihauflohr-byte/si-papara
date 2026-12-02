/**
 * Blocs du robot mBot (Makeblock, carte mCore à puce Arduino)
 * Ce fichier ne sert que dans MakeCode : il donne les blocs, et le robot dessiné du simulateur. Le mBot n'a pas de
 * micro:bit : quand l'élève clique sur Télécharger, la page Robots du site traduit son programme (main.ts) en un code
 * que comprend le programme de base du mBot (outils/robots/arduino), et l'écrit dans le robot par le câble USB.
 *
 * Le mBot :
 *   roues            : M1 à gauche, M2 à droite
 *   ultrason         : port 3 (les deux « yeux » à l'avant)
 *   suiveur de ligne : port 2, deux capteurs sous l'avant (gauche, droite)
 *   capteur de lumière, 2 lumières RVB (les phares), buzzer, bouton (= bouton A) : sur la carte
 *   télécommande     : récepteur infrarouge sur la carte (télécommande Makeblock)
 * Pas d'écran, pas de bouton B, pas de capteur d'obstacle infrarouge, pas de radio.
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

// les touches de la télécommande Makeblock du mBot (codes du signal NEC, bibliothèque Makeblock)
enum ToucheTelecommande {
    //% block="A"
    A = 69,
    //% block="B"
    B = 70,
    //% block="C"
    C = 71,
    //% block="D"
    D = 68,
    //% block="E"
    E = 67,
    //% block="F"
    F = 13,
    //% block="▲"
    Haut = 64,
    //% block="▼"
    Bas = 25,
    //% block="◀"
    Gauche = 7,
    //% block="▶"
    Droite = 9,
    //% block="⚙"
    Reglage = 21,
    //% block="0"
    Zero = 22,
    //% block="1"
    Un = 12,
    //% block="2"
    Deux = 24,
    //% block="3"
    Trois = 94,
    //% block="4"
    Quatre = 8,
    //% block="5"
    Cinq = 28,
    //% block="6"
    Six = 90,
    //% block="7"
    Sept = 66,
    //% block="8"
    Huit = 82,
    //% block="9"
    Neuf = 74
}

//% color="#E67E22" weight=100 icon="" block="Robot"
//% groups="['Déplacements', 'Capteurs', 'Phares', 'Télécommande']"
namespace robot {
    // le robot que le simulateur de robots de MakeCode dessine (le même que pour le Keyestudio)
    const SIM_PRODUIT = 0x3c767e02
    // les évènements de la télécommande (numéro libre)
    const EV_TELECOMMANDE = 0x5250

    // ---------- Dans le simulateur de MakeCode : le robot dessiné sous la micro:bit ----------
    // MakeCode a un simulateur de robots (canal « robot », celui de l'extension microbit-robot de Microsoft) : il dessine
    // le robot sur un tapis (gris clair, une ligne noire, des caisses à pousser). Les blocs lui envoient la vitesse des
    // roues et la couleur des phares ; il renvoie ce que voient les capteurs de sol (1023 sur la ligne noire, 0 sur le
    // tapis) et l'ultrason (en cm). « shim=TD_NOOP » : ces fonctions ne marchent que dans le simulateur.
    // Pas de valeur initiale ici : ce fichier peut s'exécuter après main.ts
    let simId: string
    let simGauche: number
    let simDroite: number
    let simCouleur: number
    let simCapteurs: number        // 1 : capteurs de sol, 2 : ultrason
    let simSol: number[]           // les 5 capteurs de sol du simulateur ; on lit 1 (gauche) et 3 (droite)
    let simDistance: number        // cm ; rien encore : -1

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

    // ---------- Déplacements ----------

    /**
     * Fait tourner une roue. Vitesse négative = marche arrière.
     * @param cote roue à commander
     * @param vitesse de -100 à 100 %, eg: 50
     */
    //% blockId=mbot_moteur block="roue $cote vitesse $vitesse \\%"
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
    //% blockId=mbot_roues block="roues gauche $gauche \\% droite $droite \\%"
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
    //% blockId=mbot_avancer block="avancer vitesse $vitesse \\%"
    //% vitesse.min=0 vitesse.max=100 vitesse.defl=50
    //% group="Déplacements" weight=100
    export function avancer(vitesse: number): void {
        roues(vitesse, vitesse)
    }

    /**
     * Fait reculer le robot tout droit.
     * @param vitesse de 0 à 100 %, eg: 50
     */
    //% blockId=mbot_reculer block="reculer vitesse $vitesse \\%"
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
    //% blockId=mbot_tourner block="tourner à $cote vitesse $vitesse \\%"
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
    //% blockId=mbot_arreter block="arrêter le robot"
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
    //% blockId=mbot_regler_gauche block="régler la roue gauche à $pourcentage \\%"
    //% pourcentage.min=50 pourcentage.max=100 pourcentage.defl=100
    //% group="Déplacements" weight=50
    export function reglerRoueGauche(pourcentage: number): void {
    }

    /**
     * Ralentit la roue droite quand elle va plus vite que la gauche (le robot tourne vers la gauche en avançant).
     * Tous les blocs de déplacement en tiennent compte. À placer dans « au démarrage ».
     * @param pourcentage de 50 à 100 %, eg: 100
     */
    //% blockId=mbot_regler_droite block="régler la roue droite à $pourcentage \\%"
    //% pourcentage.min=50 pourcentage.max=100 pourcentage.defl=100
    //% group="Déplacements" weight=49
    export function reglerRoueDroite(pourcentage: number): void {
    }

    // ---------- Capteurs ----------

    /**
     * Distance mesurée par le capteur à ultrasons (les « yeux » à l'avant), en cm (400 si rien devant).
     */
    //% blockId=mbot_distance block="distance devant (cm)"
    //% group="Capteurs" weight=100
    export function distance(): number {
        return simDistanceCm()
    }

    /**
     * Vrai si un obstacle est collé devant le robot.
     * Le mBot n'a pas de capteur d'obstacle infrarouge : ce bloc utilise l'ultrason (moins de 8 cm), pour les deux côtés.
     * @param cote capteur à lire
     */
    //% blockId=mbot_obstacle block="obstacle à $cote"
    //% group="Capteurs" weight=90
    export function obstacle(cote: CoteRobot): boolean {
        return simDistanceCm() < 8
    }

    /**
     * Vrai si le capteur de ligne (sous l'avant du robot) voit du noir.
     * @param cote capteur à lire
     */
    //% blockId=mbot_ligne block="sol noir à $cote"
    //% group="Capteurs" weight=80
    export function ligne(cote: CoteRobot): boolean {
        return simSolNoir(cote)
    }

    /**
     * Vrai si le capteur de ligne (sous l'avant du robot) voit du blanc,
     * par exemple le bord blanc du tatami.
     * @param cote capteur à lire
     */
    //% blockId=mbot_sol_blanc block="sol blanc à $cote"
    //% group="Capteurs" weight=79
    export function solBlanc(cote: CoteRobot): boolean {
        return !ligne(cote)
    }

    /**
     * Luminosité mesurée par le capteur de lumière de la carte (0 à 1023).
     */
    //% blockId=mbot_luminosite block="luminosité"
    //% group="Capteurs" weight=70
    export function luminosite(): number {
        return input.lightLevel() * 4
    }

    // ---------- Phares : les deux lumières RVB de la carte ----------

    /**
     * Allume les deux phares de la couleur choisie (0 à 255 par couleur).
     * @param rouge eg: 255
     * @param vert eg: 0
     * @param bleu eg: 0
     */
    //% blockId=mbot_phares_rvb block="phares rouge $rouge vert $vert bleu $bleu"
    //% rouge.min=0 rouge.max=255 vert.min=0 vert.max=255 bleu.min=0 bleu.max=255
    //% inlineInputMode=inline
    //% group="Phares" weight=90
    export function pharesRVB(rouge: number, vert: number, bleu: number): void {
        simPhares((Math.constrain(rouge, 0, 255) << 16) | (Math.constrain(vert, 0, 255) << 8) | Math.constrain(bleu, 0, 255))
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
     * Allume les deux phares d'une couleur.
     * @param couleur couleur des phares
     */
    //% blockId=mbot_phares block="phares $couleur"
    //% group="Phares" weight=100
    export function phares(couleur: CouleurPhares): void {
        const c = rvb(couleur)
        pharesRVB(c[0], c[1], c[2])
    }

    /**
     * Allume un seul phare (celui de gauche ou celui de droite) d'une couleur.
     * Dans le simulateur, le robot dessiné n'a qu'une couleur : les deux phares la prennent.
     * @param cote le phare
     * @param couleur couleur du phare
     */
    //% blockId=mbot_phare block="phare à $cote $couleur"
    //% group="Phares" weight=80
    export function phare(cote: CoteRobot, couleur: CouleurPhares): void {
        phares(couleur)
    }

    /**
     * Allume un seul phare (celui de gauche ou celui de droite) : rouge, vert et bleu de 0 à 255.
     * @param cote le phare
     * @param rouge eg: 255
     * @param vert eg: 0
     * @param bleu eg: 0
     */
    //% blockId=mbot_phare_rvb block="phare à $cote rouge $rouge vert $vert bleu $bleu"
    //% rouge.min=0 rouge.max=255 vert.min=0 vert.max=255 bleu.min=0 bleu.max=255
    //% inlineInputMode=inline
    //% group="Phares" weight=70
    export function phareRVB(cote: CoteRobot, rouge: number, vert: number, bleu: number): void {
        pharesRVB(rouge, vert, bleu)
    }

    // ---------- Télécommande (récepteur infrarouge de la carte) ----------
    // Sur le mBot, la page traduit ces blocs pour son programme de base, qui décode le signal NEC de la télécommande.
    // Dans le simulateur, il n'y a pas de télécommande : rien ne se passe.

    /**
     * Lance ces blocs quand on appuie sur une touche de la télécommande du mBot.
     * @param touche la touche
     */
    //% blockId=mbot_telecommande block="lorsque la touche $touche de la télécommande est pressée"
    //% touche.fieldEditor="gridpicker" touche.fieldOptions.columns=3
    //% group="Télécommande" weight=50 advanced=true
    export function surTouche(touche: ToucheTelecommande, handler: () => void): void {
        control.onEvent(EV_TELECOMMANDE, touche + 1, handler)
    }

    /**
     * Lance ces blocs quand on appuie sur n'importe quelle touche de la télécommande ;
     * « code de la touche » dit laquelle.
     */
    //% blockId=mbot_telecommande_toutes block="lorsqu'une touche de la télécommande est pressée"
    //% group="Télécommande" weight=49 advanced=true
    export function surToucheQuelconque(handler: () => void): void {
        control.onEvent(EV_TELECOMMANDE, EventBusValue.MICROBIT_EVT_ANY, handler)
    }

    /**
     * Vrai tant que la touche est gardée enfoncée : pour piloter le robot comme une voiture télécommandée,
     * dans « toujours ».
     * @param touche la touche
     */
    //% blockId=mbot_telecommande_enfoncee block="touche $touche de la télécommande enfoncée"
    //% touche.fieldEditor="gridpicker" touche.fieldOptions.columns=3
    //% group="Télécommande" weight=48 advanced=true
    export function toucheEnfoncee(touche: ToucheTelecommande): boolean {
        return false
    }

    /**
     * Le code de la dernière touche reçue (-1 si aucune).
     */
    //% blockId=mbot_telecommande_code block="code de la touche de la télécommande"
    //% group="Télécommande" weight=47 advanced=true
    export function codeTouche(): number {
        return -1
    }

    /**
     * Le code d'une touche, à comparer avec « code de la touche de la télécommande ».
     * @param touche la touche
     */
    //% blockId=mbot_telecommande_valeur block="code de $touche"
    //% touche.fieldEditor="gridpicker" touche.fieldOptions.columns=3
    //% group="Télécommande" weight=46 advanced=true
    export function valeurTouche(touche: ToucheTelecommande): number {
        return touche
    }
}
