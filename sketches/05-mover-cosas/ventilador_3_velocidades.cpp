/*
 * Ventilador de 3 velocidades
 *
 * Cada pulsación pasa a la siguiente velocidad: parado, lento (180), medio
 * (218) y rápido (255). Tres LEDs indican la velocidad.
 *
 * Montaje y explicación: docs/index.html → Mis proyectos
 * Subirlo: pio run -e ventilador_3_velocidades -t upload -t monitor
 */

#include <Arduino.h>

const int EN = 25, IN1 = 26, IN2 = 27, BTN = 4;
const int SPEEDS[4] = {0, 180, 218, 255};
const int LEDS[4] = {0, 21, 19, 18};
int lastBtnState = HIGH, speedIdx = 0;

void motor(int vel) {             // de -255 (atrás) a 255 (adelante)
  digitalWrite(IN1, vel > 0);
  digitalWrite(IN2, vel < 0);
  analogWrite(EN, abs(vel));      // velocidad
}

void ledIndicator() {
  for (int i = 1; i < 4; i++) {
    digitalWrite(LEDS[i], LOW);
  }
  if (speedIdx != 0) {
    digitalWrite(LEDS[speedIdx], HIGH);
  }
}

void setup() {
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  for (int i = 1; i < 4; i++) pinMode(LEDS[i], OUTPUT);
  pinMode(BTN, INPUT_PULLUP);
}

void loop() {
  int btnState = digitalRead(BTN);
  if (lastBtnState == HIGH && btnState == LOW) {
    speedIdx++;
    if (speedIdx > 3) speedIdx = 0;
  }
  lastBtnState = btnState;
  motor(SPEEDS[speedIdx]);
  ledIndicator();
  delay(50); 
}
