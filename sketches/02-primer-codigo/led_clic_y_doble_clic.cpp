/*
 * LED con clic y doble clic
 *
 * Un clic enciende o apaga el LED. Un doble clic (dos pulsaciones en menos de
 * 400 ms) lo pone a parpadear cada 300 ms.
 *
 * Montaje y explicación: docs/index.html → Mis proyectos
 * Subirlo: pio run -e led_clic_y_doble_clic -t upload -t monitor
 */

#include <Arduino.h>

const int BTN = 18, LED = 23;
const int OFF = 0, ON = 1, BLINK = 2;

int ledStatus = LOW, last = HIGH, pressed = 0;
int status = OFF;

void blink () {
  const int DELAY = 300; 
  static int last = 0;
  static int ledStatusB = LOW;
  if (millis() - last > DELAY) {
    ledStatusB = ledStatusB ? LOW : HIGH;
    digitalWrite(LED, ledStatusB);
    last = millis();
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(BTN, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  int btnState = digitalRead(BTN);  // HIGH = suelto, LOW = pulsado
  if (last == LOW && btnState == HIGH) {
    if (millis() - pressed > 400) {
      ledStatus = ledStatus ? LOW : HIGH;
      digitalWrite(LED, ledStatus);
      status = ledStatus;
    } else {
      status = BLINK;
    }
    pressed = millis();
  }
  if (status == BLINK) {
    blink();
  }
  last = btnState;
}
