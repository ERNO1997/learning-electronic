/*
 * Contador en el display de 4 dígitos
 *
 * Cuenta de 0 a 9999 en el display de 4 dígitos con multiplexado. El
 * potenciómetro elige la velocidad de cuenta, de 10 a 1000 ms.
 *
 * Montaje y explicación: docs/index.html → Mis proyectos
 * Subirlo: pio run -e contador_display_4_digitos -t upload -t monitor
 */

#include <Arduino.h>

const int DATA = 23, LATCH = 18, CLOCK = 19, POT = 13;
const bool ANODO_COMUN = false;   // cámbialo a true si los segmentos salen al revés

const int DIG[4] = {25, 26, 27, 32};

// Cada bit es un segmento: dp g f e d c b a  (de Q7 a Q0)
const byte NUM[10] = {0x3F,0x06,0x5B,0x4F,0x66,0x6D,0x7D,0x07,0x7F,0x6F};

void write595(byte patron) {
  if (ANODO_COMUN) patron = ~patron;       // invierte todos los bits
  digitalWrite(LATCH, LOW);                // escaparate cerrado
  shiftOut(DATA, CLOCK, MSBFIRST, patron); // mete las 8 cajas en la cinta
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

int counter = 0;
unsigned long lastUpdate = 0;

void setup() {
  Serial.begin(115200);
  pinMode(DATA, OUTPUT); pinMode(LATCH, OUTPUT); pinMode(CLOCK, OUTPUT); pinMode(POT, INPUT);
  for (int i = 0; i < 4; i++) {
    pinMode(DIG[i], OUTPUT); digitalWrite(DIG[i], HIGH);
  }
}

void loop() {
  int potValue = analogRead(POT);
  int delay = map(potValue, 0, 4095, 10, 1000);
  unsigned long now = millis();
  if (counter < 9999 && now - lastUpdate > delay) {
    counter++;
    Serial.println(counter);
    lastUpdate = now;
  }
  show(counter);
}
