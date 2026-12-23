/*
 * Nivel de burbuja
 *
 * Un nivel de albañil en la OLED. Al arrancar calibra el GY-6500 con 200
 * lecturas; luego calcula la inclinación con atan2, la suaviza con un filtro
 * (0,9 · anterior + 0,1 · nueva) y dibuja la burbuja.
 *
 * Montaje y explicación: docs/index.html → Mis proyectos
 * Subirlo: pio run -e nivel_de_burbuja -t upload -t monitor
 */

#include <Arduino.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <GY6500.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);   // ancho, alto, bus, sin pin de reset
GY6500 imu;                                  // dirección 0x68, bus Wire

float baseX = 0, baseY = 0, baseZ = 1;
float angXf = 0, angYf = 0;
float angle = 0;
unsigned long lastMs = 0;

void calibrate() {
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
  oled.setCursor(0, 4);
  oled.setTextSize(1);
  oled.println("Calibrando...");
  oled.display();

  int valid = 0;
  int sumX = 0, sumY = 0, sumZ = 0;
  Serial.println("Calibrating...");
  for (int i = 0; i < 200; i++) {
    IMUData d;
    if (!imu.readValues(d)) {
      Serial.println("Error leyendo el GY-6500");
      delay(100);
      continue;
    }
    sumX += d.accelX;
    sumY += d.accelY;
    sumZ += d.accelZ;
    valid++;
    delay(100);
  }
  if (valid == 0) return;
  baseX = (float) sumX / valid;
  baseY = (float) sumY / valid;
  baseZ = (float) sumZ / valid - 16384;
  Serial.printf("Calibrated: {x: %.6f, y: %.6f, z: %.6f}\n", baseX, baseY, baseZ);
}

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);                        // SDA, SCL (primero el bus, luego los dispositivos)
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) { for (;;); }   // si falla, se queda aquí
  oled.cp437(true);

  if (!imu.begin()) {
    Serial.printf("GY-6500 no encontrado (WHO_AM_I = 0x%02X)\n", imu.whoAmI());
    for (;;);
  }
  calibrate();
}

void drawCircle() {
  oled.clearDisplay();
  int x = map(angYf, -45, 45, 119, 8);
  int y = map(angXf, -45, 45, 55, 24);
  oled.setTextColor(SSD1306_WHITE);
  oled.setCursor(0, 4);
  oled.setTextSize(1);
  oled.printf("X: %.0f\xF8, Y: %.0f\xF8", angYf, angXf);
  oled.drawLine(0, 15, 127, 15, SSD1306_WHITE);
  oled.fillCircle(x, y, 8, SSD1306_WHITE);
  oled.display();
}

void loop() {
  IMUData d;
  if (!imu.readValues(d)) {
    Serial.println("Error leyendo el GY-6500");
    delay(100);
    return;
  }

  float ax = (d.accelX - baseX) / 16384.0, ay = (d.accelY - baseY) / 16384.0, az = (d.accelZ - baseZ) / 16384.0;

  float angX = constrain(atan2(ax, az) * 180 / PI, -45, 45);
  float angY = constrain(atan2(ay, az) * 180 / PI, -45, 45);

  angXf = 0.9 * angXf + 0.1 * angX;
  angYf = 0.9 * angYf + 0.1 * angY;

  // Serial.printf("Inclinación X: %.1f y Y: %.1f\n", angX, angY);
  unsigned long now = micros();
  float dt = (now - lastMs) / 1000000.0;
  lastMs = now;
  float gz = d.gyroZ / 131.0;
  Serial.println(dt * gz);
  drawCircle();
  delay(20);
}
