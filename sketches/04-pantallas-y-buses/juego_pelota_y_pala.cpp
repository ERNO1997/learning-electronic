/*
 * Juego de pelota y pala
 *
 * Una pelota rebota por la OLED. El potenciómetro mueve la barra. Lleva la
 * puntuación y muestra GAME OVER si la pelota se escapa.
 *
 * Montaje y explicación: docs/index.html → Mis proyectos
 * Subirlo: pio run -e juego_pelota_y_pala -t upload -t monitor
 */

#include <Arduino.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 oled(128, 64, &Wire, -1);   // ancho, alto, bus, sin pin de reset

const int POT = 34;
bool gameOver = false;

struct Coords {
  int x = 0;
  int y = 0;
};

Coords ballPos{ 0, 16 };
Coords ballSpeed{ 2, 2 };

int ballRadious = 2, barStart = 16, barSize = 16, score = 0;


void setup() {
  Wire.begin(21, 22);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) { for (;;); }   // si falla, se queda aquí
  oled.cp437(true);
  Serial.begin(115200);
}

void drawGame () {
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);

  // Game over
  if (gameOver) {
    oled.setTextSize(2);
    oled.setCursor(0, 16);
    oled.println("GAME OVER");
    oled.printf("SCORE: %d", score);
  } else {
    // Score
    oled.setTextSize(1);
    oled.setCursor(0, 4);
    oled.printf("SCORE: %d", score);
    oled.drawLine(0, 15, 127, 15, SSD1306_WHITE);
    // Game
    oled.drawCircle(ballPos.x + ballRadious, ballPos.y + ballRadious, ballRadious, SSD1306_WHITE);
    oled.fillRect(126, barStart, 2, barSize, SSD1306_WHITE);
  }

  


  oled.display();
}

void loop() {
  if (!gameOver) {
    // Update bar position
    barStart = map(analogRead(POT), 0, 4095, 16, 63 - barSize);

    // Update ball position
    ballPos.x += ballSpeed.x;
    ballPos.y += ballSpeed.y;

    // Update movement direction if bounces and manage right side bounce (game over or score up)

    if (ballPos.x > 127 - ballRadious * 2 - 2 && ballPos.y >= barStart && ballPos.y <= barStart + barSize) {
      score += 1;
      ballPos.x = 127 - ballRadious * 2 - 2;
      ballSpeed.x *= -1;
    } else if (ballPos.x > 127 - ballRadious * 2) {
      gameOver = true;
      return;
    }

    if (ballPos.x < 0) {
      ballPos.x = 0;
      ballSpeed.x *= -1;
    } 
    if (ballPos.y < 16) {
      ballPos.y = 16;
      ballSpeed.y *= -1;
    } else if (ballPos.y > 63 - ballRadious * 2) {
      ballPos.y = 63 - ballRadious * 2;
      ballSpeed.y *= -1;
    }
  }

  drawGame();
  delay(50);
}
