/*
 * Teclado de control
 *
 * El proyecto que compila ahora mismo. Cada tecla hace algo: 1 enciende el LED
 * rojo 1 s, 2 el verde 1 s, 3 suena el zumbador 1 s, 4 muestra 8888 en el
 * display y 5 muestra 1111.
 *
 * Montaje y explicación: docs/index.html → Mis proyectos
 * Subirlo: pio run -t upload -t monitor
 */

#include <Arduino.h>
#include <Keypad.h>
#include <ESP32Servo.h>

const int DATA = 23, LATCH = 18, CLOCK = 19;
const int DIG[4] = {32, 33, 25, 26};
const int RED = 22, GREEN = 21, BUZZ = 14;

const byte F = 4, C = 4;
char teclas[F][C] = {
  {'1','2','3','A'},
  {'4','5','6','B'},
  {'7','8','9','C'},
  {'*','0','#','D'}
};
byte pinF[F] = {35, 34, 36, 39};
byte pinC[C] = {4, 16, 17, 27};

class KeypadSinPullup : public Keypad {
public:
  using Keypad::Keypad;
  void pin_mode(byte pin, byte modo) override {
    if (pin >= 34 && modo == INPUT_PULLUP) modo = INPUT;   // ya tiene su 10 kΩ por fuera
    pinMode(pin, modo);
  }
};

KeypadSinPullup kp(makeKeymap(teclas), pinF, pinC, F, C);

Servo s;

// Cada bit es un segmento: dp g f e d c b a  (de Q7 a Q0)
const byte NUM[10] = {0x3F,0x06,0x5B,0x4F,0x66,0x6D,0x7D,0x07,0x7F,0x6F};

void write595(byte pattern) {
  digitalWrite(LATCH, LOW);                // escaparate cerrado
  shiftOut(DATA, CLOCK, MSBFIRST, pattern); // mete las 8 cajas en la cinta
  digitalWrite(LATCH, HIGH);               // abre el escaparate: salen las 8 a la vez
}

void show(int n) {
  int digits[4] = {n/1000, n/100%10, n/10%10, n%10};
  for (int i = 0; i < 4; i++) {
    write595(NUM[digits[i]]); // pone los segmentos de esa cifra
    digitalWrite(DIG[i], LOW);      // enciende solo este dígito
    delay(3);
    digitalWrite(DIG[i], HIGH);     // lo apaga antes de pasar al siguiente
  }
}

void setup() {
  Serial.begin(115200);
  s.attach(13, 500, 2400);
  pinMode(RED, OUTPUT); pinMode(GREEN, OUTPUT); pinMode(BUZZ, OUTPUT);
  for (int i = 0; i < 4; i++) {
    pinMode(DIG[i], OUTPUT);
    digitalWrite(DIG[i], HIGH);
  }
}

void loop() {
  char key = kp.getKey();
  if (key) Serial.println(key);
  if (key == '1') {
    digitalWrite(RED, HIGH);
    delay(1000);
    digitalWrite(RED, LOW);
  }
  if (key == '2') {
    digitalWrite(GREEN, HIGH);
    delay(1000);
    digitalWrite(GREEN, LOW);
  }
  if (key == '3') {
    digitalWrite(BUZZ, HIGH);
    delay(1000);
    digitalWrite(BUZZ, LOW);
  }
  if (key == '4') {
    show(8888);
  }
  if (key == '5') {
    show(1111);
  }
}
