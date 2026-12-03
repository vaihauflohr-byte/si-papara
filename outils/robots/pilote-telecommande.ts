// ==================== Télécommande (activité « Télécommande ») ====================
// Ajouté au pilote du robot (Keyestudio, Maqueen) dans le projet de cette activité seulement.
// Le téléphone (page Télécommande du site, dans l'appli SI Papara : iPhone, Android, ordinateur) envoie ses ordres par
// Internet à la page Relais, ouverte sur l'ordinateur de la salle ; une micro:bit « relais » branchée en USB les envoie
// par radio aux robots. Pas de Bluetooth : rien à installer sur les téléphones, et le robot garde sa radio.
// Paquets radio (radio.sendBuffer, groupe 87, 19 octets au plus) :
//   relais → robot : [0x53, type, numéro de série du robot (4 octets), a (2 octets), b (2 octets), numéro d'ordre]
//                    type 1 joystick (a = x, b = y, de -100 à 100), 2 bouton enfoncé (a = n), 3 bouton relâché,
//                    4 curseur (a = n, b = valeur), 5 « le téléphone est là », 6 « le téléphone est parti »
//   robot → relais : [0x52, type, numéro de série (4 octets), …]
//                    type 0 « je suis là » (+ nom, 5 lettres), 1 une valeur (+ valeur Float32 + nom, 9 octets au plus),
//                    2 / 3 un message (+ numéro, morceau, 11 octets de texte ; 3 : la suite arrive)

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
    // 200 téléphone connecté, 201 téléphone parti
    const EV_TELEPHONE = 0x5251
    const GROUPE_RADIO = 87
    // Pas de valeur initiale ici : ce fichier peut s'exécuter après main.ts
    let demarre: boolean
    let connecte: boolean
    let pilotage: boolean
    let enfonces: number          // un bit par bouton
    let jx: number
    let jy: number
    let derniereJ: number
    let derniereNouvelle: number
    let dernierOrdre: number
    let curseurs: number[]
    let serie: number
    let nomsMontres: string[]
    let quandMontres: number[]
    let numeroMessage: number
    let quandMessage: number

    function demarrer(): void {
        if (demarre) return
        demarre = true
        connecte = false
        enfonces = 0
        jx = 0
        jy = 0
        derniereJ = 0
        derniereNouvelle = 0
        dernierOrdre = -1
        curseurs = [0, 0, 0, 0, 0]
        nomsMontres = []
        quandMontres = []
        numeroMessage = 0
        quandMessage = -1000
        serie = control.deviceSerialNumber()
        radio.setGroup(GROUPE_RADIO)
        radio.setTransmitPower(7)
        radio.onReceivedBuffer(function (b: Buffer) {
            recevoir(b)
        })
        control.inBackground(function () {
            // « je suis là » toutes les secondes (le relais fait la liste des robots), décalé au hasard d'un robot à l'autre
            basic.pause(randint(0, 1000))
            let tours = 0
            while (true) {
                const t = input.runningTime()
                // sécurité : le joystick ne dit plus rien depuis 1 s → le robot s'arrête
                if ((jx != 0 || jy != 0) && t - derniereJ > 1000) arreterJoystick()
                // plus rien du relais depuis 2,5 s : le téléphone est parti
                if (connecte && t - derniereNouvelle > 2500) deconnecter()
                if (tours % 10 == 0) annoncer()
                tours += 1
                basic.pause(100)
            }
        })
    }

    function annoncer(): void {
        const nom = control.deviceName()
        const b = control.createBuffer(11)
        b[0] = 0x52
        b[1] = 0
        b.setNumber(NumberFormat.Int32LE, 2, serie)
        for (let i = 0; i < 5; i++) b[6 + i] = nom.charCodeAt(i)
        radio.sendBuffer(b)
    }

    function arreterJoystick(): void {
        const roulait = jx != 0 || jy != 0
        jx = 0
        jy = 0
        if (pilotage && roulait) robot.arreter()
    }

    function deconnecter(): void {
        connecte = false
        dernierOrdre = -1
        enfonces = 0
        arreterJoystick()
        control.raiseEvent(EV_TELEPHONE, 201)
    }

    function recevoir(b: Buffer): void {
        if (b.length < 11 || b[0] != 0x53) return
        if (b.getNumber(NumberFormat.Int32LE, 2) != serie) return
        const type = b[1]
        if (type == 6) {          // le téléphone est parti
            if (connecte) deconnecter()
            return
        }
        derniereNouvelle = input.runningTime()
        if (!connecte) {
            connecte = true
            dernierOrdre = -1          // le relais a pu redémarrer : ses numéros d'ordre aussi
            control.raiseEvent(EV_TELEPHONE, 200)
        }
        // boutons et curseurs : le relais les envoie trois fois (la radio peut en perdre un) ; on ne les prend qu'une fois
        if (type == 2 || type == 3 || type == 4) {
            if (b[10] == dernierOrdre) return
            dernierOrdre = b[10]
        }
        const a = b.getNumber(NumberFormat.Int16LE, 6)
        const v = b.getNumber(NumberFormat.Int16LE, 8)
        if (type == 1) joystick(a, v)
        else if (type == 2) bouton(a, true)
        else if (type == 3) bouton(a, false)
        else if (type == 4) {
            if (a >= 1 && a <= 4) curseurs[a] = v
        }
    }

    function joystick(x: number, y: number): void {
        jx = Math.constrain(x, -100, 100)
        jy = Math.constrain(y, -100, 100)
        derniereJ = input.runningTime()
        if (pilotage) {
            // une roue avance plus que l'autre pour tourner (joystick vers la droite : la roue gauche va plus vite)
            if (jx == 0 && jy == 0) robot.arreter()
            else robot.roues(Math.constrain(jy + jx, -100, 100), Math.constrain(jy - jx, -100, 100))
        }
    }

    function bouton(n: number, bas: boolean): void {
        if (n < 1 || n > 16) return
        if (bas) {
            enfonces = enfonces | (1 << n)
            control.raiseEvent(EV_TELEPHONE, n)
        } else {
            enfonces = enfonces & ~(1 << n)
            control.raiseEvent(EV_TELEPHONE, 100 + n)
        }
    }

    // la radio démarre avec le robot, pour que le relais le voie tout de suite
    demarrer()

    /**
     * Le joystick de la télécommande fait rouler le robot (vers l'avant : il avance ; sur le côté : il tourne).
     * À placer dans « au démarrage ». Si le téléphone part, le robot s'arrête.
     */
    //% blockId=tel_piloter block="piloter le robot avec le joystick du téléphone"
    //% group="Piloter" weight=100
    export function piloterAvecJoystick(): void {
        demarrer()
        pilotage = true
    }

    /**
     * La position gauche-droite du joystick du téléphone : de -100 (à gauche) à 100 (à droite), 0 au milieu.
     */
    //% blockId=tel_joystick_x block="joystick du téléphone : gauche-droite"
    //% group="Piloter" weight=90
    export function joystickX(): number {
        demarrer()
        return jx
    }

    /**
     * La position arrière-avant du joystick du téléphone : de -100 (vers soi) à 100 (vers l'avant), 0 au milieu.
     */
    //% blockId=tel_joystick_y block="joystick du téléphone : arrière-avant"
    //% group="Piloter" weight=89
    export function joystickY(): number {
        demarrer()
        return jy
    }

    /**
     * La valeur d'un curseur de la télécommande (à ajouter dans la page Télécommande : « Modifier »).
     * @param numero le curseur, de 1 à 4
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
     * Ce que fait le robot quand on appuie sur un bouton de la télécommande.
     */
    //% blockId=tel_bouton block="lorsque le bouton $bouton du téléphone est pressé"
    //% bouton.fieldEditor="gridpicker" bouton.fieldOptions.columns=4
    //% group="Boutons" weight=100
    export function surBouton(bouton: BoutonTelephone, handler: () => void): void {
        demarrer()
        control.onEvent(EV_TELEPHONE, bouton, handler)
    }

    /**
     * Ce que fait le robot quand on lâche un bouton de la télécommande.
     */
    //% blockId=tel_bouton_relache block="lorsque le bouton $bouton du téléphone est relâché"
    //% bouton.fieldEditor="gridpicker" bouton.fieldOptions.columns=4
    //% group="Boutons" weight=90
    export function surBoutonRelache(bouton: BoutonTelephone, handler: () => void): void {
        demarrer()
        control.onEvent(EV_TELEPHONE, 100 + bouton, handler)
    }

    /**
     * Vrai tant qu'on garde le doigt sur ce bouton de la télécommande.
     */
    //% blockId=tel_bouton_enfonce block="bouton $bouton du téléphone enfoncé"
    //% bouton.fieldEditor="gridpicker" bouton.fieldOptions.columns=4
    //% group="Boutons" weight=80
    export function boutonEnfonce(bouton: BoutonTelephone): boolean {
        demarrer()
        return (enfonces & (1 << bouton)) != 0
    }

    /**
     * Montre une valeur sur le téléphone, dans l'affichage qui porte ce nom (page Télécommande : « Modifier »).
     * Le nom : 9 lettres au plus. Au plus 5 fois par seconde pour un même nom.
     */
    //% blockId=tel_montrer block="montrer sur le téléphone $nom = $valeur"
    //% nom.defl="distance"
    //% group="Montrer" weight=100
    export function montrer(nom: string, valeur: number): void {
        demarrer()
        if (!connecte) return
        const t = input.runningTime()
        let i = nomsMontres.indexOf(nom)
        if (i < 0) {
            if (nomsMontres.length >= 8) return
            nomsMontres.push(nom)
            quandMontres.push(-1000)
            i = nomsMontres.length - 1
        }
        if (t - quandMontres[i] < 200) return
        quandMontres[i] = t
        const n = Buffer.fromUTF8(nom)
        const L = Math.min(9, n.length)
        const b = control.createBuffer(10 + L)
        b[0] = 0x52
        b[1] = 1
        b.setNumber(NumberFormat.Int32LE, 2, serie)
        b.setNumber(NumberFormat.Float32LE, 6, valeur)
        for (let k = 0; k < L; k++) b[10 + k] = n[k]
        radio.sendBuffer(b)
    }

    /**
     * Écrit un message sur le téléphone (44 octets au plus ; au plus 2 messages par seconde).
     */
    //% blockId=tel_ecrire block="écrire sur le téléphone $texte"
    //% group="Montrer" weight=90
    export function ecrire(texte: string): void {
        demarrer()
        if (!connecte) return
        const t = input.runningTime()
        if (t - quandMessage < 500) return
        quandMessage = t
        numeroMessage = (numeroMessage + 1) % 256
        const s = Buffer.fromUTF8(texte)
        const total = Math.min(44, s.length)
        let debut = 0
        let morceau = 0
        while (true) {
            const L = Math.min(11, total - debut)
            const b = control.createBuffer(8 + L)
            b[0] = 0x52
            b[1] = debut + L >= total ? 2 : 3
            b.setNumber(NumberFormat.Int32LE, 2, serie)
            b[6] = numeroMessage
            b[7] = morceau
            for (let k = 0; k < L; k++) b[8 + k] = s[debut + k]
            radio.sendBuffer(b)
            debut += L
            morceau += 1
            if (debut >= total) break
        }
    }

    /**
     * Fait défiler le nom du robot sur son écran (5 lettres) : c'est ce nom qu'on choisit sur le téléphone.
     */
    //% blockId=tel_nom block="montrer le nom du robot"
    //% group="Connexion" weight=100
    export function montrerNom(): void {
        demarrer()
        basic.showString(control.deviceName())
    }

    /**
     * Ce que fait le robot quand un téléphone le choisit.
     */
    //% blockId=tel_connecte_evt block="lorsque le téléphone se connecte"
    //% group="Connexion" weight=90
    export function surConnexion(handler: () => void): void {
        demarrer()
        control.onEvent(EV_TELEPHONE, 200, handler)
    }

    /**
     * Ce que fait le robot quand le téléphone part (ou ne répond plus) : le robot s'est déjà arrêté.
     */
    //% blockId=tel_deconnecte_evt block="lorsque le téléphone se déconnecte"
    //% group="Connexion" weight=80
    export function surDeconnexion(handler: () => void): void {
        demarrer()
        control.onEvent(EV_TELEPHONE, 201, handler)
    }

    /**
     * Vrai quand un téléphone pilote ce robot.
     */
    //% blockId=tel_connecte block="téléphone connecté"
    //% group="Connexion" weight=70
    export function estConnecte(): boolean {
        demarrer()
        return !!connecte
    }
}
