/* SI Papara — programme de base des robots à carte Arduino : mBot (Makeblock, carte mCore) et Rover (DFRobotShop
   Rover V2). Il est écrit dans le robot à chaque envoi, avec le programme de l'élève.

   Le programme de l'élève est fait dans MakeCode (page Robots du site), avec les mêmes blocs Robot que les robots
   micro:bit ; la page le traduit en un code compact (assets/robots-arduino.js) et l'écrit dans la mémoire flash, à
   l'adresse 0x5000, juste après ce programme de base, par le chargeur (bootloader) Arduino, comme l'IDE Arduino.
   Ce programme de base lit ce code et l'exécute : plusieurs tâches à tour de rôle (« au démarrage », chaque
   « toujours », « lorsque le bouton A est pressé »), chacune avec sa pile de nombres entiers sur 32 bits.

   Le code (en flash, à 0x5000) :
     'S' 'I' 'P' '1', robot (1 mBot, 2 Rover), nombre de variables globales, longueur du code (2 octets, poids
     faible d'abord), somme de contrôle (2 octets : somme des octets du code), 6 octets libres, puis le code ;
     « au démarrage » commence au début du code ; les adresses des sauts sont comptées depuis le début du code.
   Les instructions : voir OP_* ci-dessous ; SYS n appelle une fonction du robot (SYS_*).

   Les branchements :
     mBot (bibliothèque Makeblock, MeMCore.h, et programme d'usine du mBot) :
       roue gauche M1 : vitesse broche 6 (OC0A), sens broche 7 ; en avant : sens bas
       roue droite M2 : vitesse broche 5 (OC0B), sens broche 4 ; en avant : sens haut
       ultrason (port 3) : une seule broche, A3 ; suiveur de ligne (port 2) : gauche 9, droite 10 (haut = blanc)
       2 lumières RVB WS2812 : broche 13 ; buzzer : broche 8 ; bouton : A7 (analogique, appuyé si < 100) ;
       capteur de lumière : A6 ; récepteur infrarouge de la télécommande : broche 2 (INT0), signal NEC
     Rover (guide DFRobotShop Rover V2) :
       roue gauche M1 : vitesse broche 6, sens broche 8 ; roue droite M2 : vitesse broche 5, sens broche 7 ;
       en avant : sens bas ; lumière : broche 13
   Compilation : outils/robots/arduino/construire.sh (avr-gcc), essais : tester-vm.js (simulateur avr8js). */
#include <avr/io.h>
#include <avr/interrupt.h>
#include <avr/pgmspace.h>
#include <util/delay.h>
#include <stdint.h>

#if defined(ROBOT_MBOT)
#define ROBOT_ID 1
#elif defined(ROBOT_ROVER)
#define ROBOT_ID 2
#else
#error "définir ROBOT_MBOT ou ROBOT_ROVER"
#endif

#define PROG 0x5000u
#define ENTETE 16
#define NB_GLOBALES 64
#define NB_TACHES 6
#define PILE 24
#define APPELS 6

// ---------- les instructions ----------
enum {
  OP_FIN = 0x00, OP_I8 = 0x01, OP_I16 = 0x02, OP_I32 = 0x03, OP_LG = 0x04, OP_SG = 0x05, OP_LL = 0x06, OP_SL = 0x07,
  OP_POP = 0x08, OP_DUP = 0x09,
  OP_ADD = 0x10, OP_SUB = 0x11, OP_MUL = 0x12, OP_DIV = 0x13, OP_MOD = 0x14, OP_NEG = 0x15, OP_NOT = 0x16,
  OP_EQ = 0x17, OP_NE = 0x18, OP_LT = 0x19, OP_LE = 0x1A, OP_GT = 0x1B, OP_GE = 0x1C,
  OP_JMP = 0x20, OP_JZ = 0x21, OP_JNZ = 0x22, OP_CALL = 0x23, OP_RET = 0x24, OP_RETV = 0x25, OP_YIELD = 0x26,
  OP_SPAWN = 0x27, OP_ONBTN = 0x28, OP_ONIR = 0x29, OP_SYS = 0x30
};
enum {
  SYS_PAUSE = 1, SYS_MILLIS, SYS_ROUE, SYS_ROUES, SYS_AVANCER, SYS_RECULER, SYS_TOURNER, SYS_ARRETER,
  SYS_DISTANCE, SYS_OBSTACLE, SYS_LIGNE, SYS_SOLBLANC, SYS_LUMINOSITE, SYS_PHARES_RVB, SYS_PHARES, SYS_BOUTON_A,
  SYS_SON, SYS_SON_CONTINU, SYS_HASARD, SYS_ABS, SYS_MIN, SYS_MAX, SYS_BORNER, SYS_REGLER_G, SYS_REGLER_D,
  SYS_ECRIRE, SYS_LUMIERE, SYS_SON_FOND, SYS_IR_CODE, SYS_IR_ENFONCEE
};
// les erreurs (envoyées sur le port série, et les phares en rouge)
enum { E_PILE = 1, E_OP = 2, E_APPELS = 3, E_TACHES = 4, E_SYS = 5, E_VAR = 6 };

// ---------- le temps : Timer0 (aussi les vitesses des moteurs, broches 5 et 6), 1,024 ms par débordement ----------
static volatile uint32_t t_ms;
static volatile uint8_t t_frac;
ISR(TIMER0_OVF_vect) {
  uint32_t m = t_ms;
  uint8_t f = t_frac + 3;
  m += 1;
  if (f >= 125) { f -= 125; m += 1; }
  t_frac = f;
  t_ms = m;
}
static uint32_t millis(void) {
  uint8_t s = SREG;
  cli();
  uint32_t m = t_ms;
  SREG = s;
  return m;
}

// ---------- le port série (115200 bauds) : messages pour la page ----------
static void serie_init(void) {
  UCSR0A = _BV(U2X0);
  UBRR0 = 16;
  UCSR0B = _BV(TXEN0);
  UCSR0C = _BV(UCSZ01) | _BV(UCSZ00);
}
static void serie_car(char c) {
  while (!(UCSR0A & _BV(UDRE0))) {}
  UDR0 = c;
}
static void serie_texte(const char *t) { while (*t) serie_car(*t++); }
static void serie_nombre(int32_t n) {
  char b[12];
  uint8_t i = 0;
  uint32_t u = n < 0 ? (uint32_t)(-n) : (uint32_t)n;
  if (n < 0) serie_car('-');
  do { b[i++] = '0' + (u % 10); u /= 10; } while (u);
  while (i) serie_car(b[--i]);
}

// ---------- les moteurs ----------
static int8_t reglage[2] = { 100, 100 };     // réglage des roues (%), gauche puis droite

static void pwm(uint8_t cote, uint8_t v) {
  // gauche : broche 6 (OC0A), droite : broche 5 (OC0B) ; 0 : sortie coupée (bas), comme analogWrite(0)
  if (cote == 0) {
    if (v == 0) { TCCR0A &= ~_BV(COM0A1); PORTD &= ~_BV(PD6); }
    else { OCR0A = v; TCCR0A |= _BV(COM0A1); }
  } else {
    if (v == 0) { TCCR0A &= ~_BV(COM0B1); PORTD &= ~_BV(PD5); }
    else { OCR0B = v; TCCR0A |= _BV(COM0B1); }
  }
}

static void sens(uint8_t cote, uint8_t haut) {
#if defined(ROBOT_MBOT)
  if (cote == 0) { if (haut) PORTD |= _BV(PD7); else PORTD &= ~_BV(PD7); }
  else { if (haut) PORTD |= _BV(PD4); else PORTD &= ~_BV(PD4); }
#else
  if (cote == 0) { if (haut) PORTB |= _BV(PB0); else PORTB &= ~_BV(PB0); }
  else { if (haut) PORTD |= _BV(PD7); else PORTD &= ~_BV(PD7); }
#endif
}

// vitesse de -100 à 100 % (positif : en avant), avec le réglage de la roue
static void roue(uint8_t cote, int32_t v) {
  if (v > 100) v = 100;
  if (v < -100) v = -100;
  v = v * reglage[cote] / 100;
  uint8_t avant = v >= 0;
  uint8_t d = (uint8_t)((avant ? v : -v) * 255 / 100);
#if defined(ROBOT_MBOT)
  // gauche : M1 monté à l'envers (en avant : sens bas) ; droite : M2 (en avant : sens haut)
  sens(cote, cote == 0 ? !avant : avant);
#else
  sens(cote, !avant);
#endif
  pwm(cote, d);
}

#if defined(ROBOT_MBOT)
// ---------- le convertisseur analogique (A6 lumière, A7 bouton du mBot) ----------
static uint16_t analogique(uint8_t voie) {
  ADMUX = _BV(REFS0) | (voie & 7);
  ADCSRA = _BV(ADEN) | _BV(ADSC) | _BV(ADPS2) | _BV(ADPS1) | _BV(ADPS0);
  while (ADCSRA & _BV(ADSC)) {}
  return ADC;
}

// ---------- les capteurs ----------
static uint32_t us_quand;
static int32_t us_cm = 400;
#endif

static int32_t distance(void) {
#if defined(ROBOT_MBOT)
  // une mesure au plus toutes les 25 ms, comme la bibliothèque Makeblock ; une seule broche (A3 = PC3)
  uint32_t t = millis();
  if (us_quand && t - us_quand < 25) return us_cm;
  us_quand = t ? t : 1;
  DDRC |= _BV(PC3);
  PORTC &= ~_BV(PC3);
  _delay_us(2);
  PORTC |= _BV(PC3);
  _delay_us(10);
  PORTC &= ~_BV(PC3);
  DDRC &= ~_BV(PC3);
  // Timer1 : 0,5 µs par pas ; attendre le début de l'écho (au plus 4 ms), puis sa fin (au plus 25 ms : 430 cm)
  uint16_t t0 = TCNT1;
  while (!(PINC & _BV(PC3))) { if ((uint16_t)(TCNT1 - t0) > 8000) { us_cm = 400; return us_cm; } }
  t0 = TCNT1;
  while (PINC & _BV(PC3)) { if ((uint16_t)(TCNT1 - t0) > 50000) { us_cm = 400; return us_cm; } }
  uint16_t d = TCNT1 - t0;
  int32_t cm = ((int32_t)d + 58) / 116;  // 58 µs par cm, 2 pas par µs (arrondi)
  us_cm = (cm <= 0 || cm >= 400) ? 400 : cm;
  return us_cm;
#else
  return 400;
#endif
}

// sol noir sous le capteur (0 gauche, 1 droite)
static uint8_t noir(uint8_t cote) {
#if defined(ROBOT_MBOT)
  uint8_t b = cote == 0 ? PB1 : PB2;
  return !(PINB & _BV(b));
#else
  (void)cote;
  return 1;
#endif
}

static uint8_t bouton_a(void) {
#if defined(ROBOT_MBOT)
  return analogique(7) < 100;
#else
  return 0;
#endif
}

// ---------- les lumières (mBot : 2 WS2812 sur la broche 13 = PB5 ; Rover : la lumière de la broche 13) ----------
static uint8_t couleurs[6];                  // vert, rouge, bleu pour chaque lumière (ordre WS2812)

#if defined(ROBOT_MBOT)
// 16 MHz : un bit dure 20 cycles ; haut 6 cycles (0,375 µs) pour un 0, 12 cycles (0,75 µs) pour un 1
static void __attribute__((noinline)) ws2812(const uint8_t *p, uint8_t n) {
  uint8_t haut = PORTB | _BV(PB5), bas = PORTB & ~_BV(PB5), octet, bits;
  uint8_t s = SREG;
  cli();
  asm volatile(
    "octet_%=:            \n\t"
    "ld   %[octet], %a[p]+ \n\t"
    "ldi  %[bits], 8      \n\t"
    "bit_%=:              \n\t"
    "out  %[port], %[haut] \n\t"
    "nop \n\t nop \n\t nop \n\t nop \n\t"
    "sbrs %[octet], 7     \n\t"
    "out  %[port], %[bas]  \n\t"
    "nop \n\t nop \n\t nop \n\t nop \n\t nop \n\t"
    "out  %[port], %[bas]  \n\t"
    "nop \n\t nop \n\t nop \n\t"
    "lsl  %[octet]        \n\t"
    "dec  %[bits]         \n\t"
    "brne bit_%=          \n\t"
    "dec  %[n]            \n\t"
    "brne octet_%=        \n\t"
    : [octet] "=&d" (octet), [bits] "=&d" (bits), [p] "+e" (p), [n] "+r" (n)
    : [port] "I" (_SFR_IO_ADDR(PORTB)), [haut] "r" (haut), [bas] "r" (bas));
  SREG = s;
  _delay_us(60);                          // la pause qui fait prendre les couleurs
}
#endif

static void montrer_lumieres(void) {
#if defined(ROBOT_MBOT)
  ws2812(couleurs, 6);
#else
  if (couleurs[0] | couleurs[1] | couleurs[2] | couleurs[3] | couleurs[4] | couleurs[5]) PORTB |= _BV(PB5);
  else PORTB &= ~_BV(PB5);
#endif
}

// n : 0 les deux, 1 la droite, 2 la gauche (comme mBlock : la lumière 1 est à droite)
static void lumiere(uint8_t n, int32_t r, int32_t v, int32_t b) {
  r = r < 0 ? 0 : r > 255 ? 255 : r;
  v = v < 0 ? 0 : v > 255 ? 255 : v;
  b = b < 0 ? 0 : b > 255 ? 255 : b;
  for (uint8_t i = 0; i < 2; i++) {
    if (n && n != i + 1) continue;
    couleurs[3 * i] = (uint8_t)v;
    couleurs[3 * i + 1] = (uint8_t)r;
    couleurs[3 * i + 2] = (uint8_t)b;
  }
  montrer_lumieres();
}

static const uint8_t COULEURS[7][3] PROGMEM = {
  { 255, 0, 0 }, { 0, 255, 0 }, { 0, 0, 255 }, { 255, 255, 0 }, { 255, 0, 255 }, { 255, 255, 255 }, { 0, 0, 0 }
};

// ---------- le buzzer (mBot : broche 8 = PB0), par Timer2 qui inverse la broche ----------
static volatile uint32_t son_fin;           // 0 : son continu
ISR(TIMER2_COMPA_vect) {
#if defined(ROBOT_MBOT)
  PINB = _BV(PB0);
#endif
}
static void son(int32_t f) {
#if defined(ROBOT_MBOT)
  if (f < 31 || f > 20000) { TIMSK2 = 0; TCCR2B = 0; PORTB &= ~_BV(PB0); return; }
  static const uint16_t pres[] = { 8, 32, 64, 128, 256, 1024 };
  static const uint8_t cs[] = { 2, 3, 4, 5, 6, 7 };
  for (uint8_t i = 0; i < 6; i++) {
    uint32_t c = F_CPU / (2UL * pres[i] * (uint32_t)f);
    if (c >= 1 && c <= 256) {
      TCCR2A = _BV(WGM21);
      TCCR2B = cs[i];
      OCR2A = (uint8_t)(c - 1);
      TCNT2 = 0;
      TIMSK2 = _BV(OCIE2A);
      return;
    }
  }
#else
  (void)f;
#endif
}

// ---------- la télécommande (mBot : récepteur infrarouge sur la broche 2 = INT0) ----------
// Signal NEC : 9 ms + 4,5 ms pour commencer, puis 32 bits (adresse sur 16 bits, code de la touche, code inversé) ;
// un 0 dure 1,125 ms, un 1 2,25 ms (impulsion + silence) ; touche gardée enfoncée : une répétition (9 + 2,25 ms)
// toutes les 110 ms. Le récepteur passe à 0 pendant chaque impulsion : on mesure le temps d'un front descendant au
// suivant (Timer1, 0,5 µs par pas), comme le pilote des robots micro:bit.
static volatile int16_t ir_dernier = -1;    // code de la dernière touche (-1 : rien encore)
static volatile uint32_t ir_quand;          // moment du dernier signal (code ou répétition)
static volatile int16_t ir_nouveau = -1;    // une touche vient d'arriver (pour lancer les blocs « lorsque… »)
#if defined(ROBOT_MBOT)
static volatile int8_t ir_bits = -1;
static volatile uint8_t ir_code, ir_inverse;
static volatile uint16_t ir_avant;
static volatile uint32_t ir_avant_ms;
ISR(INT0_vect) {
  uint16_t n = TCNT1;
  uint32_t m = t_ms;
  uint16_t us = (uint16_t)(n - ir_avant) / 2;
  uint8_t long_ = (m - ir_avant_ms) > 20;
  ir_avant = n;
  ir_avant_ms = m;
  if (!long_ && us < 2700) {                 // un bit : 1,125 ms → 0, 2,25 ms → 1
    if (ir_bits < 0) return;
    uint8_t bit = us >= 1600;
    if (ir_bits >= 16 && ir_bits < 24) ir_code |= bit << (ir_bits - 16);
    if (ir_bits >= 24) ir_inverse |= bit << (ir_bits - 24);
    if (++ir_bits == 32) {
      ir_bits = -1;
      if ((uint8_t)(ir_code ^ ir_inverse) == 0xff) { ir_dernier = ir_code; ir_quand = m; ir_nouveau = ir_code; }
    }
    return;
  }
  ir_bits = -1;
  if (long_) return;
  if (us < 12500) { if (ir_dernier >= 0) ir_quand = m; }       // répétition : la touche est toujours enfoncée
  else if (us < 14500) { ir_bits = 0; ir_code = 0; ir_inverse = 0; }   // début d'un signal
}
#endif

// ---------- le hasard ----------
static uint32_t graine = 2463534242UL;
static uint32_t hasard(void) {
  graine ^= graine << 13;
  graine ^= graine >> 17;
  graine ^= graine << 5;
  return graine;
}

// ---------- les tâches ----------
enum { LIBRE = 0, PRETE, DORT, ARRET };
typedef struct {
  uint16_t pc;
  uint8_t etat, sp, fp, nappels;
  uint32_t reveil;
  uint16_t ret_pc[APPELS];
  uint8_t ret_fp[APPELS];
  int32_t pile[PILE];
} Tache;

static Tache taches[NB_TACHES];
static int32_t globales[NB_GLOBALES];
static uint16_t longueur;
static uint8_t nglobales;
static uint16_t gestionnaire_a = 0xffff;    // « lorsque le bouton A est pressé »
static uint8_t tache_a = 0xff;              // la tâche qui l'exécute
#define NB_IR 8
static uint16_t ir_gest[NB_IR];             // « lorsque la touche … de la télécommande est pressée »
static uint16_t ir_touche[NB_IR];           // son code, 0x100 : n'importe quelle touche
static uint8_t ir_tache[NB_IR];
static uint8_t n_ir;
static uint8_t erreur;

static uint8_t lire8(uint16_t a) { return pgm_read_byte_near(PROG + ENTETE + a); }
static uint16_t lire16(uint16_t a) { return lire8(a) | ((uint16_t)lire8(a + 1) << 8); }

static void panne(uint8_t code, uint16_t pc) {
  if (erreur) return;
  erreur = code;
  roue(0, 0);
  roue(1, 0);
  son(0);
  for (uint8_t i = 0; i < NB_TACHES; i++) taches[i].etat = LIBRE;
  lumiere(0, 40, 0, 0);
  serie_texte("ERREUR ");
  serie_nombre(code);
  serie_car(' ');
  serie_nombre(pc);
  serie_car('\n');
}

// une nouvelle tâche ; rend son numéro (0xff : plus de place)
static uint8_t lancer(uint16_t entree) {
  for (uint8_t i = 0; i < NB_TACHES; i++) {
    if (taches[i].etat == LIBRE) {
      Tache *t = &taches[i];
      t->pc = entree;
      t->sp = 0;
      t->fp = 0;
      t->nappels = 0;
      t->etat = PRETE;
      return i;
    }
  }
  panne(E_TACHES, entree);
  return 0xff;
}

// une fonction du robot ; rend 1 si la tâche doit s'arrêter là (pause)
static uint8_t systeme(Tache *t, uint8_t n) {
#define DEPILE() (t->pile[--t->sp])
#define EMPILE(v) do { if (t->sp >= PILE) { panne(E_PILE, t->pc); return 1; } t->pile[t->sp++] = (v); } while (0)
#define BESOIN(k) do { if (t->sp < (k)) { panne(E_PILE, t->pc); return 1; } } while (0)
  int32_t a, b, c;
  switch (n) {
    case SYS_PAUSE: BESOIN(1); a = DEPILE(); if (a < 0) a = 0; t->reveil = millis() + (uint32_t)a; t->etat = DORT; return 1;
    case SYS_MILLIS: EMPILE((int32_t)millis()); return 0;
    case SYS_ROUE: BESOIN(2); b = DEPILE(); a = DEPILE(); roue(a == 1, b); return 0;
    case SYS_ROUES: BESOIN(2); b = DEPILE(); a = DEPILE(); roue(0, a); roue(1, b); return 0;
    case SYS_AVANCER: BESOIN(1); a = DEPILE(); roue(0, a); roue(1, a); return 0;
    case SYS_RECULER: BESOIN(1); a = DEPILE(); roue(0, -a); roue(1, -a); return 0;
    case SYS_TOURNER: BESOIN(2); b = DEPILE(); a = DEPILE(); if (a == 1) { roue(0, b); roue(1, -b); } else { roue(0, -b); roue(1, b); } return 0;
    case SYS_ARRETER: roue(0, 0); roue(1, 0); return 0;
    case SYS_DISTANCE: EMPILE(distance()); return 0;
    case SYS_OBSTACLE: BESOIN(1); t->sp--; EMPILE(distance() < 8); return 0;
    case SYS_LIGNE: BESOIN(1); a = DEPILE(); EMPILE(noir(a == 1)); return 0;
    case SYS_SOLBLANC: BESOIN(1); a = DEPILE(); EMPILE(!noir(a == 1)); return 0;
    case SYS_LUMINOSITE:
#if defined(ROBOT_MBOT)
      EMPILE(analogique(6));
#else
      EMPILE(0);
#endif
      return 0;
    case SYS_PHARES_RVB: BESOIN(3); c = DEPILE(); b = DEPILE(); a = DEPILE(); lumiere(0, a, b, c); return 0;
    case SYS_PHARES:
      BESOIN(1); a = DEPILE();
      if (a < 0 || a > 6) a = 6;
      lumiere(0, pgm_read_byte(&COULEURS[a][0]), pgm_read_byte(&COULEURS[a][1]), pgm_read_byte(&COULEURS[a][2]));
      return 0;
    case SYS_BOUTON_A: EMPILE(bouton_a()); return 0;
    case SYS_SON:
      BESOIN(2); b = DEPILE(); a = DEPILE();
      son(a);
      if (b < 0) b = 0;
      son_fin = millis() + (uint32_t)b;
      if (!son_fin) son_fin = 1;
      t->reveil = son_fin;
      t->etat = DORT;
      return 1;
    case SYS_SON_CONTINU: BESOIN(1); a = DEPILE(); son_fin = 0; son(a); return 0;
    case SYS_HASARD:
      BESOIN(2); b = DEPILE(); a = DEPILE();
      if (b < a) { c = a; a = b; b = c; }
      EMPILE(a + (int32_t)(hasard() % (uint32_t)(b - a + 1)));
      return 0;
    case SYS_ABS: BESOIN(1); a = DEPILE(); EMPILE(a < 0 ? -a : a); return 0;
    case SYS_MIN: BESOIN(2); b = DEPILE(); a = DEPILE(); EMPILE(a < b ? a : b); return 0;
    case SYS_MAX: BESOIN(2); b = DEPILE(); a = DEPILE(); EMPILE(a > b ? a : b); return 0;
    case SYS_BORNER: BESOIN(3); c = DEPILE(); b = DEPILE(); a = DEPILE(); EMPILE(a < b ? b : a > c ? c : a); return 0;
    case SYS_REGLER_G: BESOIN(1); a = DEPILE(); reglage[0] = a < 0 ? 0 : a > 100 ? 100 : a; return 0;
    case SYS_REGLER_D: BESOIN(1); a = DEPILE(); reglage[1] = a < 0 ? 0 : a > 100 ? 100 : a; return 0;
    case SYS_ECRIRE: BESOIN(1); a = DEPILE(); serie_nombre(a); serie_car('\n'); return 0;
    case SYS_LUMIERE: BESOIN(4); c = DEPILE(); b = DEPILE(); a = DEPILE(); lumiere((uint8_t)DEPILE(), a, b, c); return 0;
    case SYS_SON_FOND:          // le son part, le programme continue
      BESOIN(2); b = DEPILE(); a = DEPILE();
      son(a);
      if (b < 0) b = 0;
      son_fin = millis() + (uint32_t)b;
      if (!son_fin) son_fin = 1;
      return 0;
    case SYS_IR_CODE: EMPILE(ir_dernier); return 0;
    case SYS_IR_ENFONCEE: {
      BESOIN(1); a = DEPILE();
      uint8_t s = SREG; cli(); int16_t d = ir_dernier; uint32_t q = ir_quand; SREG = s;
      EMPILE(d >= 0 && d == a && millis() - q < 200);
      return 0;
    }
  }
  panne(E_SYS, t->pc);
  return 1;
#undef DEPILE
#undef EMPILE
#undef BESOIN
}

// exécute la tâche jusqu'à une pause, sa fin, ou 300 instructions (une boucle sans pause ne bloque pas les autres)
static void executer(Tache *t) {
#define DEPILE() (t->pile[--t->sp])
#define EMPILE(v) do { if (t->sp >= PILE) { panne(E_PILE, pc0); return; } t->pile[t->sp++] = (v); } while (0)
#define BESOIN(k) do { if (t->sp < (k)) { panne(E_PILE, pc0); return; } } while (0)
  for (uint16_t q = 0; q < 300; q++) {
    uint16_t pc0 = t->pc;
    if (pc0 >= longueur) { panne(E_OP, pc0); return; }
    uint8_t op = lire8(pc0);
    t->pc = pc0 + 1;
    int32_t a, b;
    switch (op) {
      case OP_FIN: t->etat = LIBRE; return;
      case OP_I8: EMPILE((int8_t)lire8(t->pc)); t->pc += 1; break;
      case OP_I16: EMPILE((int16_t)lire16(t->pc)); t->pc += 2; break;
      case OP_I32: EMPILE((int32_t)((uint32_t)lire16(t->pc) | ((uint32_t)lire16(t->pc + 2) << 16))); t->pc += 4; break;
      case OP_LG: a = lire8(t->pc); t->pc += 1; if (a >= nglobales) { panne(E_VAR, pc0); return; } EMPILE(globales[a]); break;
      case OP_SG: a = lire8(t->pc); t->pc += 1; if (a >= nglobales) { panne(E_VAR, pc0); return; } BESOIN(1); globales[a] = DEPILE(); break;
      case OP_LL: a = t->fp + lire8(t->pc); t->pc += 1; if (a >= t->sp) { panne(E_VAR, pc0); return; } EMPILE(t->pile[a]); break;
      case OP_SL: a = t->fp + lire8(t->pc); t->pc += 1; BESOIN(1); b = DEPILE(); if (a >= t->sp) { panne(E_VAR, pc0); return; } t->pile[a] = b; break;
      case OP_POP: BESOIN(1); t->sp--; break;
      case OP_DUP: BESOIN(1); a = t->pile[t->sp - 1]; EMPILE(a); break;
      case OP_ADD: case OP_SUB: case OP_MUL: case OP_DIV: case OP_MOD:
      case OP_EQ: case OP_NE: case OP_LT: case OP_LE: case OP_GT: case OP_GE:
        BESOIN(2);
        b = DEPILE();
        a = DEPILE();
        switch (op) {
          case OP_ADD: a = a + b; break;
          case OP_SUB: a = a - b; break;
          case OP_MUL: a = a * b; break;
          case OP_DIV: a = b ? a / b : 0; break;
          case OP_MOD: a = b ? a % b : 0; break;
          case OP_EQ: a = a == b; break;
          case OP_NE: a = a != b; break;
          case OP_LT: a = a < b; break;
          case OP_LE: a = a <= b; break;
          case OP_GT: a = a > b; break;
          default: a = a >= b; break;
        }
        t->pile[t->sp++] = a;
        break;
      case OP_NEG: BESOIN(1); t->pile[t->sp - 1] = -t->pile[t->sp - 1]; break;
      case OP_NOT: BESOIN(1); t->pile[t->sp - 1] = !t->pile[t->sp - 1]; break;
      case OP_JMP: t->pc = lire16(t->pc); break;
      case OP_JZ: BESOIN(1); a = DEPILE(); t->pc = a ? t->pc + 2 : lire16(t->pc); break;
      case OP_JNZ: BESOIN(1); a = DEPILE(); t->pc = a ? lire16(t->pc) : t->pc + 2; break;
      case OP_CALL: {
        uint16_t cible = lire16(t->pc);
        uint8_t nargs = lire8(t->pc + 2), nlocales = lire8(t->pc + 3);
        if (t->nappels >= APPELS) { panne(E_APPELS, pc0); return; }
        BESOIN(nargs);
        t->ret_pc[t->nappels] = t->pc + 4;
        t->ret_fp[t->nappels] = t->fp;
        t->nappels++;
        t->fp = t->sp - nargs;
        for (uint8_t i = 0; i < nlocales; i++) EMPILE(0);
        t->pc = cible;
        break;
      }
      case OP_RET: case OP_RETV:
        a = 0;
        if (op == OP_RETV) { BESOIN(1); a = DEPILE(); }
        if (!t->nappels) { t->etat = LIBRE; return; }
        t->sp = t->fp;
        t->nappels--;
        t->pc = t->ret_pc[t->nappels];
        t->fp = t->ret_fp[t->nappels];
        if (op == OP_RETV) EMPILE(a);
        break;
      case OP_YIELD: return;
      case OP_SPAWN: a = lire16(t->pc); t->pc += 2; if (lancer((uint16_t)a) == 0xff) return; break;
      case OP_ONBTN: gestionnaire_a = lire16(t->pc); t->pc += 2; break;
      case OP_ONIR:
        if (n_ir < NB_IR) {
          ir_touche[n_ir] = lire8(t->pc) ? 0x100 : lire8(t->pc + 1);
          ir_gest[n_ir] = lire16(t->pc + 2);
          ir_tache[n_ir] = 0xff;
          n_ir++;
        }
        t->pc += 4;
        break;
      case OP_SYS: a = lire8(t->pc); t->pc += 1; if (systeme(t, (uint8_t)a)) return; break;
      default: panne(E_OP, pc0); return;
    }
    if (erreur) return;
  }
#undef DEPILE
#undef EMPILE
#undef BESOIN
}

// ---------- le bouton A (mBot) : un « clic » = appuyé puis relâché en moins d'une seconde, comme la micro:bit ----------
static uint8_t btn_etat, btn_compte;
static uint32_t btn_quand, btn_vu;
static void surveiller_bouton(uint32_t t) {
  if (t - btn_vu < 10) return;
  btn_vu = t;
  uint8_t b = bouton_a();
  if (b == btn_etat) { btn_compte = 0; return; }
  if (++btn_compte < 2) return;              // deux lectures pareilles de suite (anti-rebond)
  btn_compte = 0;
  btn_etat = b;
  if (b) btn_quand = t;
  else if (t - btn_quand < 1000 && gestionnaire_a != 0xffff) {
    // une seule à la fois : pas de deuxième tâche si la première tourne encore
    if (tache_a != 0xff && taches[tache_a].etat != LIBRE && taches[tache_a].pc != 0xffff) return;
    tache_a = lancer(gestionnaire_a);
  }
}

// une touche de la télécommande : on lance ses blocs (une seule fois à la fois, comme le bouton)
static void surveiller_telecommande(void) {
  uint8_t s = SREG;
  cli();
  int16_t k = ir_nouveau;
  ir_nouveau = -1;
  SREG = s;
  if (k < 0) return;
  for (uint8_t i = 0; i < n_ir; i++) {
    if (ir_touche[i] != 0x100 && ir_touche[i] != (uint16_t)k) continue;
    if (ir_tache[i] != 0xff && taches[ir_tache[i]].etat != LIBRE) continue;
    ir_tache[i] = lancer(ir_gest[i]);
  }
}

static uint8_t programme_valide(void) {
  if (pgm_read_byte_near(PROG) != 'S' || pgm_read_byte_near(PROG + 1) != 'I' || pgm_read_byte_near(PROG + 2) != 'P'
      || pgm_read_byte_near(PROG + 3) != '1') return 0;
  if (pgm_read_byte_near(PROG + 4) != ROBOT_ID) return 0;
  nglobales = pgm_read_byte_near(PROG + 5);
  longueur = pgm_read_byte_near(PROG + 6) | ((uint16_t)pgm_read_byte_near(PROG + 7) << 8);
  uint16_t somme = pgm_read_byte_near(PROG + 8) | ((uint16_t)pgm_read_byte_near(PROG + 9) << 8), s = 0;
  if (nglobales > NB_GLOBALES || longueur == 0 || longueur > 0x27f0) return 0;
  for (uint16_t i = 0; i < longueur; i++) s += lire8(i);
  return s == somme;
}

int main(void) {
  // les moteurs arrêtés tout de suite
#if defined(ROBOT_MBOT)
  DDRD |= _BV(PD4) | _BV(PD5) | _BV(PD6) | _BV(PD7);
  DDRB |= _BV(PB0) | _BV(PB5);
  DDRB &= ~(_BV(PB1) | _BV(PB2));
#else
  DDRD |= _BV(PD5) | _BV(PD6) | _BV(PD7);
  DDRB |= _BV(PB0) | _BV(PB5);
#endif
  PORTD &= ~(_BV(PD5) | _BV(PD6));
  // Timer0 : PWM rapide, 976 Hz (comme Arduino) ; Timer1 : compteur libre, 0,5 µs par pas (ultrason)
  TCCR0A = _BV(WGM01) | _BV(WGM00);
  TCCR0B = _BV(CS01) | _BV(CS00);
  TIMSK0 = _BV(TOIE0);
  TCCR1A = 0;
  TCCR1B = _BV(CS11);
#if defined(ROBOT_MBOT)
  // télécommande : interruption au front descendant de la broche 2 (avec la résistance de tirage)
  DDRD &= ~_BV(PD2);
  PORTD |= _BV(PD2);
  EICRA = _BV(ISC01);
  EIMSK = _BV(INT0);
#endif
  serie_init();
  sei();
  roue(0, 0);
  roue(1, 0);
  lumiere(0, 0, 0, 0);
#if defined(ROBOT_MBOT)
  graine ^= analogique(6) * 2654435761UL;
  serie_texte("SIP mBot 1\n");
#else
  serie_texte("SIP Rover 1\n");
#endif
  if (!programme_valide()) {
    serie_texte("PAS DE PROGRAMME\n");
    lumiere(0, 0, 0, 20);
    for (;;) {}
  }
  lancer(0);
  for (;;) {
    uint32_t t = millis();
    if (son_fin && (int32_t)(t - son_fin) >= 0) { son_fin = 0; son(0); }
    surveiller_bouton(t);
    surveiller_telecommande();
    for (uint8_t i = 0; i < NB_TACHES && !erreur; i++) {
      Tache *k = &taches[i];
      if (k->etat == DORT && (int32_t)(millis() - k->reveil) >= 0) k->etat = PRETE;
      if (k->etat == PRETE) executer(k);
    }
    if (erreur) {
      // les phares clignotent en rouge
      lumiere(0, (millis() / 300) & 1 ? 40 : 0, 0, 0);
      _delay_ms(20);
    }
  }
}
