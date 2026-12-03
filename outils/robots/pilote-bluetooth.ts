
// ==================== Télécommande Bluetooth (activité « Télécommande Bluetooth ») ====================
// Ajouté au pilote du robot (Keyestudio, Maqueen) dans le projet de cette activité seulement : il a besoin de
// l'extension Bluetooth de MakeCode, qui enlève la radio (pxt.json : « bluetooth », sans « radio », et « aucun
// appairage », comme le réglage « No Pairing Required » de MakeCode).
// La télécommande est une page du site (entrainements/telecommande.html) : le téléphone ou l'ordinateur se connecte
// à la micro:bit par le service UART Bluetooth et échange des lignes de texte terminées par un retour à la ligne :
//   téléphone → robot : J,x,y (joystick, -100 à 100) ; P,n (bouton n enfoncé) ; R,n (bouton n relâché) ;
//                       C,n,v (curseur n réglé à v)
//   robot → téléphone : V,nom,valeur (une valeur à montrer) ; T,texte (un message)

enum BoutonTelephone {
    //% block="▲"
    Haut = 1,
    //% block="▼"
    Bas = 2,
    //% block="◀"
    Gauche = 3,
    //% block="▶"
    Droite = 4,
    //% block="A"
    A = 5,
    //% block="B"
    B = 6,
    //% block="C"
    C = 7,
    //% block="D"
    D = 8,
    //% block="1"
    Un = 9,
    //% block="2"
    Deux = 10,
    //% block="3"
    Trois = 11,
    //% block="4"
    Quatre = 12,
    //% block="5"
    Cinq = 13,
    //% block="6"
    Six = 14,
    //% block="7"
    Sept = 15,
    //% block="8"
    Huit = 16
}

//% color="#1E6FD9" weight=95 icon="" block="Téléphone"
//% groups="['Piloter', 'Boutons', 'Montrer', 'Connexion']"
namespace telephone {
    // les évènements de la télécommande (numéro libre) : 1 à 16 bouton enfoncé, 101 à 116 relâché,
    // 200 connecté, 201 déconnecté
    const EV_TELEPHONE = 0x5251
    // Pas de valeur initiale ici : ce fichier peut s'exécuter après main.ts
    let demarre: boolean
    let connecte: boolean
    let pilotage: boolean
    let enfonces: number          // un bit par bouton
    let jx: number
    let jy: number
    let derniereJ: number
    let curseurs: number[]

    function demarrer(): void {
        if (demarre) return
        demarre = true
        enfonces = 0
        jx = 0
        jy = 0
        derniereJ = 0
        curseurs = [0, 0, 0, 0, 0]
        bluetooth.startUartService()
        bluetooth.onBluetoothConnected(function () {
            connecte = true
            control.raiseEvent(EV_TELEPHONE, 200)
        })
        bluetooth.onBluetoothDisconnected(function () {
            connecte = false
            enfonces = 0
            arreterJoystick()
            control.raiseEvent(EV_TELEPHONE, 201)
        })
        bluetooth.onUartDataReceived(serial.delimiters(Delimiters.NewLine), function () {
            traiter(bluetooth.uartReadUntil(serial.delimiters(Delimiters.NewLine)))
        })
        // sécurité : le joystick ne dit plus rien depuis 1 s (téléphone qui dort, connexion perdue) → le robot s'arrête
        control.inBackground(function () {
            while (true) {
                if ((jx != 0 || jy != 0) && input.runningTime() - derniereJ > 1000) arreterJoystick()
                basic.pause(100)
            }
        })
    }

    function arreterJoystick(): void {
        const roulait = jx != 0 || jy != 0
        jx = 0
        jy = 0
        if (pilotage && roulait) robot.arreter()
    }

    function nombre(t: string): number {
        const n = parseInt(t)
        return isNaN(n) ? 0 : n
    }

    function traiter(ligne: string): void {
        const p = ligne.split(",")
        if (p.length < 2) return
        if (p[0] == "J" && p.length >= 3) {
            jx = Math.constrain(nombre(p[1]), -100, 100)
            jy = Math.constrain(nombre(p[2]), -100, 100)
            derniereJ = input.runningTime()
            if (pilotage) {
                // une roue avance plus que l'autre pour tourner (joystick vers la droite : la roue gauche va plus vite)
                if (jx == 0 && jy == 0) robot.arreter()
                else robot.roues(Math.constrain(jy + jx, -100, 100), Math.constrain(jy - jx, -100, 100))
            }
        } else if (p[0] == "P") {
            const b = nombre(p[1])
            if (b < 1 || b > 16) return
            enfonces = enfonces | (1 << b)
            control.raiseEvent(EV_TELEPHONE, b)
        } else if (p[0] == "R") {
            const b = nombre(p[1])
            if (b < 1 || b > 16) return
            enfonces = enfonces & ~(1 << b)
            control.raiseEvent(EV_TELEPHONE, 100 + b)
        } else if (p[0] == "C" && p.length >= 3) {
            const n = nombre(p[1])
            if (n >= 1 && n <= 4) curseurs[n] = nombre(p[2])
        }
    }

    // le service Bluetooth démarre avec le robot, pour que le téléphone le trouve tout de suite
    demarrer()

    /**
     * Le joystick de la télécommande fait rouler le robot (vers l'avant : il avance ; sur le côté : il tourne).
     * À placer dans « au démarrage ». Si la connexion se perd, le robot s'arrête.
     */
    //% blockId=tel_piloter block="piloter le robot avec le joystick du téléphone"
    //% group="Piloter" weight=100
    export function piloterAvecJoystick(): void {
        demarrer()
        pilotage = true
    }

    /**
     * La position du joystick de la télécommande de gauche à droite : de -100 (à gauche) à 100 (à droite).
     */
    //% blockId=tel_joystick_x block="joystick du téléphone : gauche-droite"
    //% group="Piloter" weight=90
    export function joystickX(): number {
        demarrer()
        return jx
    }

    /**
     * La position du joystick de la télécommande d'arrière en avant : de -100 (en arrière) à 100 (en avant).
     */
    //% blockId=tel_joystick_y block="joystick du téléphone : arrière-avant"
    //% group="Piloter" weight=89
    export function joystickY(): number {
        demarrer()
        return jy
    }

    /**
     * La valeur d'un curseur de la télécommande (tel qu'il est réglé dans la page Télécommande).
     * @param numero de 1 à 4, eg: 1
     */
    //% blockId=tel_curseur block="curseur n° $numero du téléphone"
    //% numero.min=1 numero.max=4 numero.defl=1
    //% group="Piloter" weight=80
    export function curseur(numero: number): number {
        demarrer()
        if (numero < 1 || numero > 4) return 0
        return curseurs[numero]
    }

    /**
     * Lance ces blocs quand on appuie sur un bouton de la télécommande.
     * @param bouton le bouton
     */
    //% blockId=tel_bouton block="lorsque le bouton $bouton du téléphone est pressé"
    //% bouton.fieldEditor="gridpicker" bouton.fieldOptions.columns=4
    //% group="Boutons" weight=100
    export function surBouton(bouton: BoutonTelephone, handler: () => void): void {
        demarrer()
        control.onEvent(EV_TELEPHONE, bouton, handler)
    }

    /**
     * Lance ces blocs quand on relâche un bouton de la télécommande.
     * @param bouton le bouton
     */
    //% blockId=tel_bouton_relache block="lorsque le bouton $bouton du téléphone est relâché"
    //% bouton.fieldEditor="gridpicker" bouton.fieldOptions.columns=4
    //% group="Boutons" weight=90
    export function surBoutonRelache(bouton: BoutonTelephone, handler: () => void): void {
        demarrer()
        control.onEvent(EV_TELEPHONE, 100 + bouton, handler)
    }

    /**
     * Vrai tant qu'on garde le doigt sur le bouton de la télécommande.
     * @param bouton le bouton
     */
    //% blockId=tel_bouton_enfonce block="bouton $bouton du téléphone enfoncé"
    //% bouton.fieldEditor="gridpicker" bouton.fieldOptions.columns=4
    //% group="Boutons" weight=80
    export function boutonEnfonce(bouton: BoutonTelephone): boolean {
        demarrer()
        return (enfonces & (1 << bouton)) != 0
    }

    /**
     * Montre une valeur sur la télécommande, dans l'affichage qui a ce nom (par exemple « distance »).
     * @param nom le nom de l'affichage, eg: "distance"
     * @param valeur la valeur
     */
    //% blockId=tel_montrer block="montrer sur le téléphone $nom = $valeur"
    //% group="Montrer" weight=100
    export function montrer(nom: string, valeur: number): void {
        demarrer()
        if (connecte) bluetooth.uartWriteString("V," + nom + "," + valeur + "\n")
    }

    /**
     * Écrit un message sur la télécommande.
     * @param texte le message, eg: "Bonjour"
     */
    //% blockId=tel_ecrire block="écrire sur le téléphone $texte"
    //% group="Montrer" weight=90
    export function ecrire(texte: string): void {
        demarrer()
        if (connecte) bluetooth.uartWriteString("T," + texte + "\n")
    }

    /**
     * Fait défiler sur l'écran de la micro:bit le nom Bluetooth du robot : c'est ce nom qu'on choisit dans la page
     * Télécommande (« BBC micro:bit [nom] »).
     */
    //% blockId=tel_nom block="montrer le nom Bluetooth du robot"
    //% group="Connexion" weight=100
    export function montrerNom(): void {
        demarrer()
        basic.showString(control.deviceName())
    }

    /**
     * Lance ces blocs quand la télécommande se connecte au robot.
     */
    //% blockId=tel_connecte_evt block="lorsque le téléphone se connecte"
    //% group="Connexion" weight=90
    export function surConnexion(handler: () => void): void {
        demarrer()
        control.onEvent(EV_TELEPHONE, 200, handler)
    }

    /**
     * Lance ces blocs quand la télécommande se déconnecte (le robot s'arrête de lui-même s'il roulait au joystick).
     */
    //% blockId=tel_deconnecte_evt block="lorsque le téléphone se déconnecte"
    //% group="Connexion" weight=80
    export function surDeconnexion(handler: () => void): void {
        demarrer()
        control.onEvent(EV_TELEPHONE, 201, handler)
    }

    /**
     * Vrai quand une télécommande est connectée au robot.
     */
    //% blockId=tel_connecte block="téléphone connecté"
    //% group="Connexion" weight=70
    export function estConnecte(): boolean {
        demarrer()
        return !!connecte
    }
}
