/*
 * LEDs de ida y vuelta
 *
 * Cinco LEDs en fila. Se enciende uno cada vez, de un extremo al otro y
 * vuelta, cada 500 ms.
 *
 * Montaje y explicación: docs/index.html → Mis proyectos
 * Subirlo: pio run -e leds_ida_y_vuelta -t upload -t monitor
 */

#include <Arduino.h>

const int LEDS[] = {18, 19, 21, 22, 23};
const int DELAY = 500;


void setup() {
  for (int i = 0; i < 5; i++) {
    pinMode(LEDS[i], OUTPUT);
  }
}

void loop() {
  for (int i = 0; i < 5; i++) {
    digitalWrite(LEDS[i], HIGH);
    delay(DELAY);
    digitalWrite(LEDS[i], LOW);
  }
  for (int i = 3; i > 0; i--) {
    digitalWrite(LEDS[i], HIGH);
    delay(DELAY);
    digitalWrite(LEDS[i], LOW);
  }
}
