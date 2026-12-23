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
