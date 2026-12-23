/*
 * Juego de reflejos
 *
 * El LED se enciende tras una espera aleatoria de 2 a 5 s. Pulsa lo antes
 * posible: el monitor serie muestra tu tiempo en ms, o "Trampa" si pulsas
 * antes.
 *
 * Montaje y explicación: docs/index.html → Mis proyectos
 * Subirlo: pio run -e juego_de_reflejos -t upload -t monitor
 */

#include <Arduino.h>

const int BTN = 18, LED = 23;
long randomMiliSeconds = 0;
int last = HIGH;

void setup() {
  Serial.begin(115200);
  delay(500);
  randomMiliSeconds = random(2000, 5000);

  pinMode(BTN, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
  digitalWrite(LED, LOW);
}

void loop() {
  int btnState = digitalRead(BTN);  // HIGH = suelto, LOW = pulsado
  if (last == HIGH && btnState == LOW) {
    if (millis() < randomMiliSeconds) {
      Serial.println("Trampa");
    } else {
      Serial.printf("%ld milisegundos\n", millis() - randomMiliSeconds);
    }
    delay(50);
  }
  if (millis() >= randomMiliSeconds) {
    digitalWrite(LED, HIGH);
  }
  last = btnState;
}
