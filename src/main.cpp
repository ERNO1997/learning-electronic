/*
 * Cerradura con teclado
 *
 * El proyecto que compila ahora mismo. Escribe la clave de 4 cifras (1234) en el
 * teclado: los números van saliendo en el display. Si es correcta, se enciende
 * el LED verde, pita una vez y el servo abre el pestillo. Si no, el display y el
 * LED rojo parpadean 3 veces con el zumbador. Con # se vuelve a cerrar.
 *
 * Montaje y explicación: docs/index.html → Mis proyectos
 * Subirlo: pio run -t upload -t monitor
 */

#include <Arduino.h>
#include <Keypad.h>
#include <ESP32Servo.h>

const int DATA = 23, LATCH = 18, CLOCK = 19;
const int DIG[4] = {32, 33, 25, 26};
const int RED = 22, GREEN = 21, BUZZ = 14, SERVO = 13;

// Ángulos del pestillo. No uses 0 ni 180: muchos SG90 llegan antes a su tope,
// se quedan empujando (tiemblan y zumban) y se estropean.
const int CLOSED_ANGLE = 160, OPEN_ANGLE = 20;

const String SECRET = "1234";
String code = "";

const byte ROWS = 4, COLS = 4;
char keys[ROWS][COLS] = {
  {'1','2','3','A'},
  {'4','5','6','B'},
  {'7','8','9','C'},
  {'*','0','#','D'}
};
byte rowPins[ROWS] = {35, 34, 36, 39};
byte colPins[COLS] = {4, 16, 17, 27};

class KeypadNoPullup : public Keypad {
public:
  using Keypad::Keypad;
  void pin_mode(byte pin, byte mode) override {
    if (pin >= 34 && mode == INPUT_PULLUP) mode = INPUT;   // ya tiene su 10 kΩ por fuera
    pinMode(pin, mode);
  }
};

KeypadNoPullup kp(makeKeymap(keys), rowPins, colPins, ROWS, COLS);

Servo s;

// Cada bit es un segmento: dp g f e d c b a  (de Q7 a Q0)
const byte NUM[10] = {0x3F,0x06,0x5B,0x4F,0x66,0x6D,0x7D,0x07,0x7F,0x6F};

// "open" no sirve de nombre: ya es una función del sistema (abrir archivos)
bool isOpen = false;


void write595(byte pattern) {
  digitalWrite(LATCH, LOW);                // escaparate cerrado
  shiftOut(DATA, CLOCK, MSBFIRST, pattern); // mete las 8 cajas en la cinta
  digitalWrite(LATCH, HIGH);               // abre el escaparate: salen las 8 a la vez
}

void show(String text) {
  int len = text.length();
  // Recorre los 4 dígitos físicos (0..3)
  for (int d = 0; d < 4; d++) {
    int idx = len - 4 + d; // alinea a la derecha en 4 dígitos
    if (idx < 0 || idx >= len) continue;

    char c = text.charAt(idx);
    if (c < '0' || c > '9') continue;

    write595(NUM[c - '0']);
    digitalWrite(DIG[d], LOW);
    delay(3);
    digitalWrite(DIG[d], HIGH);
  }
}

void openLock() {
  digitalWrite(GREEN, HIGH);
  digitalWrite(BUZZ, HIGH);
  delay(200);
  digitalWrite(BUZZ, LOW);
  s.write(OPEN_ANGLE);
  isOpen = true;
}

void closeLock() {
  digitalWrite(GREEN, LOW);
  s.write(CLOSED_ANGLE);
  isOpen = false;
}

void showError() {
  for (int i = 0; i < 3; i++) {
    for (int d = 0; d < 4; d++) digitalWrite(DIG[d], LOW);
    digitalWrite(RED, HIGH);
    digitalWrite(BUZZ, HIGH);
    delay(200);
    for (int d = 0; d < 4; d++) digitalWrite(DIG[d], HIGH);
    digitalWrite(RED, LOW);
    digitalWrite(BUZZ, LOW);
    delay(400);
  }
}

void setup() {
  Serial.begin(115200);
  s.attach(SERVO, 500, 2400);
  pinMode(RED, OUTPUT); pinMode(GREEN, OUTPUT); pinMode(BUZZ, OUTPUT);
  pinMode(DATA, OUTPUT); pinMode(LATCH, OUTPUT); pinMode(CLOCK, OUTPUT);
  for (int i = 0; i < 4; i++) {
    pinMode(DIG[i], OUTPUT);
    digitalWrite(DIG[i], HIGH);
  }
  closeLock();
}

void loop() {
  char key = kp.getKey();
  if (key) Serial.println(key);

  if (isOpen) {
    if (key == '#') closeLock();    // abierta solo escucha #
  } else if (key >= '0' && key <= '9') {
    code += key;
    if (code.length() == 4) {
      if (code == SECRET) openLock();
      else showError();
      code = "";
    }
  }
  show(code);
}
