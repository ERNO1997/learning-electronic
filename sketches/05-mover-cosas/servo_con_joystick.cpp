/*
 * Servo con el joystick
 *
 * El eje X del joystick mueve el servo de 180° a 0°. Con zona muerta de 600,
 * en reposo se queda en el centro.
 *
 * Montaje y explicación: docs/index.html → Mis proyectos
 * Subirlo: pio run -e servo_con_joystick -t upload -t monitor
 */

#include <Arduino.h>
#include <ESP32Servo.h>

Servo s;

const int BTN = 32, VRx = 34, VRy = 35, SERVO = 23;

void setup() {
  Serial.begin(115200);
  pinMode(BTN, INPUT_PULLUP);
  s.attach(SERVO, 500, 2400);    // pin, pulso mínimo y máximo en microsegundos
}

void loop() {
  int value = analogRead(VRx);
  Serial.println(value);
  if (abs(value - 2000) < 600) return;
  s.write(map(value, 0, 4095, 180, 0));
  delay(20);
}
