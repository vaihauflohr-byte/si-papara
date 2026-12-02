#!/bin/sh
# Construit le programme de base des robots Arduino (mBot, Rover) : sipvm.c → binaire (avr-gcc), puis
# assets/robots-arduino-base.js (les deux binaires, en base64, pour la page Robots).
set -e
cd "$(dirname "$0")"
mkdir -p construit
for R in mbot rover; do
  D=$(echo $R | tr a-z A-Z)
  avr-gcc -mmcu=atmega328p -DF_CPU=16000000UL -DROBOT_$D -Os -Wall -Wextra -std=gnu11 -ffunction-sections \
    -fdata-sections -Wl,--gc-sections -o construit/$R.elf sipvm.c
  avr-objcopy -O binary -R .eeprom construit/$R.elf construit/$R.bin
  avr-size construit/$R.elf | tail -1
done
python3 - <<'PY'
import base64, json
d = {r: base64.b64encode(open("construit/%s.bin" % r, "rb").read()).decode() for r in ("mbot", "rover")}
s = ("/* SI Papara — programme de base des robots Arduino (outils/robots/arduino/sipvm.c, construit par construire.sh) :\n"
     "   le binaire de chaque robot, en base64, écrit dans le robot avec le programme de l'élève. */\n"
     "window.SIP_ARDUINO_BASE = " + json.dumps(d, indent=1) + ";\n")
open("../../../assets/robots-arduino-base.js", "w").write(s)
print("écrit : assets/robots-arduino-base.js", {r: len(base64.b64decode(v)) for r, v in d.items()})
PY
