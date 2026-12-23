/*
 * Punto en la OLED con el joystick
 *
 * El joystick mueve un punto por la pantalla OLED de 128 × 64. Zona muerta de
 * 300.
 *
 * Montaje y explicación: docs/index.html → Mis proyectos
 * Subirlo: pio run -e punto_oled_con_joystick -t upload -t monitor
 */

#include <Arduino.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);   // ancho, alto, bus, sin pin de reset

const int BTN = 32, VRx = 34, VRy = 35, LED = 23;
float x = 64, y = 32;

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);                        // SDA, SCL (primero el bus, luego los dispositivos)
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) { for (;;); }   // si falla, se queda aquí
  pinMode(BTN, INPUT_PULLUP);
}

void draw() {
  oled.clearDisplay();
  oled.fillCircle(round(x), round(y), 2, SSD1306_WHITE);
  oled.display();
}

void loop() {
  int dx = analogRead(VRx) - 2000;
  int dy = analogRead(VRy) - 2000;
  if (abs(dx) > 300) {
    dx += (dx > 0) ? -300 : 300;
    x = constrain(x + dx / 600.0, 2.0, 125.0);
  }
  if (abs(dy) > 300) {
    dy += (dy > 0) ? -300 : 300;
    y = constrain(y + dy / 600.0, 2.0, 61.0);
  }
  draw();
  delay(20);
}
