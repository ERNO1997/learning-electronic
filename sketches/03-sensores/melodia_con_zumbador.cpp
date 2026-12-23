/*
 * Melodía con el zumbador
 *
 * Toca las 12 primeras notas de "Cumpleaños feliz" una vez, al arrancar, con
 * tone().
 *
 * Montaje y explicación: docs/index.html → Mis proyectos
 * Subirlo: pio run -e melodia_con_zumbador -t upload -t monitor
 */

#include <Arduino.h>

const int BUZ = 19;
const int DO = 262, MI = 330, SOL = 392;
const int nota[] = {262, 262, 294, 262, 349, 330,  262, 262, 294, 262, 392, 349};
const int dur[]  = {300, 100, 400, 400, 400, 800,  300, 100, 400, 400, 400, 800};

void setup() {
  for (int i = 0; i < 12; i++) {
    tone(BUZ, nota[i], dur[i]);
    delay(dur[i] * 1.2);           // un poco de aire entre notas
  }
  noTone(BUZ);
}

void loop() {}
