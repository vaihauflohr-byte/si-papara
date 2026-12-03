// Relais des télécommandes (site SI Papara) : cette micro:bit est branchée en USB sur l'ordinateur de la salle, où la
// page Relais est ouverte. Elle passe les paquets radio entre la page et les robots, sans rien y changer :
//   page → relais (câble USB, 115 200 bauds) : « B » + le paquet en hexadécimal, puis un retour à la ligne → radio
//   radio → relais → page : « B » + le paquet en hexadécimal
//   « ? » → « RELAIS SIP 1 » (la page vérifie que c'est bien le relais)
// Groupe radio 87, celui des robots de l'activité « Télécommande ».
serial.redirectToUSB()
serial.setBaudRate(BaudRate.BaudRate115200)
serial.setRxBufferSize(128)
serial.setTxBufferSize(128)
radio.setGroup(87)
radio.setTransmitPower(7)
let paquets = 0

// le paquet écrit en hexadécimal par la page ; un paquet abîmé est laissé de côté (sans planter)
function lireHex(t: string): Buffer {
    const chiffres = "0123456789abcdef"
    if (t.length < 2 || t.length > 38 || t.length % 2 != 0) return null
    const b = control.createBuffer(t.length / 2)
    for (let i = 0; i < t.length; i += 2) {
        const h = chiffres.indexOf(t.charAt(i))
        const l = chiffres.indexOf(t.charAt(i + 1))
        if (h < 0 || l < 0) return null
        b[i / 2] = h * 16 + l
    }
    return b
}

radio.onReceivedBuffer(function (b) {
    serial.writeLine("B" + b.toHex())
    paquets += 1
})

serial.onDataReceived(serial.delimiters(Delimiters.NewLine), function () {
    const ligne = serial.readUntil(serial.delimiters(Delimiters.NewLine)).trim().toLowerCase()
    if (ligne == "?") {
        serial.writeLine("RELAIS SIP 1")
    } else if (ligne.charAt(0) == "b") {
        const b = lireHex(ligne.substr(1))
        if (b) {
            radio.sendBuffer(b)
            paquets += 1
        }
    }
})

// l'écran : une antenne, et un point qui clignote quand des paquets passent
basic.showLeds(`
    . # # # .
    # . . . #
    . . # . .
    . # . # .
    . . # . .
    `)
basic.forever(function () {
    if (paquets > 0) {
        paquets = 0
        led.toggle(4, 4)
    } else {
        led.unplot(4, 4)
    }
    basic.pause(100)
})
