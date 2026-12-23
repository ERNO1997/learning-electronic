#include <Arduino.h>

const int LED = 23, BTN = 22, R = 27, G = 26, B = 25;

const int CHANGING_DELAY = 2000;

int lastBtnStatus = HIGH, i = 0, changing = false, lastChange = 0;

const int r[] = {255, 0, 0, 255, 255};
const int g[] = {0, 255, 0, 255, 255};
const int b[] = {0, 0, 255, 0, 255};

void setup() {
  pinMode(BTN, INPUT_PULLUP);
    analogWrite(R, r[i]);
    analogWrite(G, g[i]);
    analogWrite(B, b[i]);
}

void changeColors() {
  if (millis() - lastChange > CHANGING_DELAY) {
    i++;
    if (i > 4) i = 0;
    analogWrite(R, r[i]);
    analogWrite(G, g[i]);
    analogWrite(B, b[i]);
    lastChange = millis();
  }
}

void loop() {
  int btnStatus = digitalRead(BTN);
  if (lastBtnStatus == HIGH && btnStatus == LOW) {
    changing = !changing;
  }

  if (changing) {
    changeColors();
  }

  lastBtnStatus = btnStatus;
  delay(50);
}
