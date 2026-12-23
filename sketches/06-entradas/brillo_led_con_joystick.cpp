/*
 * Brillo del LED con el joystick
 *
 * Un clic en la palanca enciende o apaga el LED. Empujar el eje Y sube o baja
 * el brillo de 0 a 100 %, con corrección gamma 2.2 para que el cambio se vea
 * uniforme. Zona muerta de 600 alrededor del centro.
 *
 * Montaje y explicación: docs/index.html → Mis proyectos
 * Subirlo: pio run -e brillo_led_con_joystick -t upload -t monitor
 */

#include <Arduino.h>

const int BTN = 32, VRx = 34, VRy = 35, LED = 23;
int lastBtnState = HIGH, bright = 50;
bool ledOn = false;

void setup() {
  Serial.begin(115200);
  pinMode(BTN, INPUT_PULLUP);
}

void loop() {
  int btnState = digitalRead(BTN);
  if (lastBtnState == HIGH && btnState == LOW) ledOn = !ledOn;
  lastBtnState = btnState;


  if (ledOn) {
    int d = 2000 - analogRead(VRy);
    if (abs(d) > 600) {
      d += (d > 0) ? -600 : 600;
      bright = constrain(bright + d / 1400.0, 0.0, 100.0);
    }
    analogWrite(LED, round(255 * pow(bright / 100.0, 2.2)));
  } else {
    analogWrite(LED, 0);
  }
  delay(20);
}
