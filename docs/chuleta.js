/* Chuleta de código: una ficha por cada idea que practican tus proyectos.
   Los proyectos (proyectos.js, campo con) enlazan aquí con el id de la ficha.
   Cada ficha: id, t (título), g (grupo), l (lección donde se explica), d (qué es, HTML), c (ejemplo). */
window.CHULETA = [
/* ---------- Tiempo ---------- */
{id:'ch-delay', g:'Tiempo', t:'delay()', l:10,
 d:'Para el programa los milisegundos que le digas. Es cómodo, pero mientras espera no lee botones ni hace nada más.',
 c:`digitalWrite(LED, HIGH);
delay(500);          // medio segundo sin hacer nada
digitalWrite(LED, LOW);
delay(500);`},
{id:'ch-millis', g:'Tiempo', t:'millis() sin bloquear', l:10,
 d:'<code>millis()</code> dice cuántos ms lleva encendida la placa. Guardas cuándo hiciste algo y, en cada vuelta de <code>loop()</code>, miras si ya pasó el tiempo. Así el programa nunca se para.',
 c:`unsigned long antes = 0;

void loop() {
  if (millis() - antes >= 500) {   // ¿han pasado 500 ms?
    antes = millis();
    estado = !estado;
    digitalWrite(LED, estado);
  }
  // aquí puedes leer botones a la vez
}`},
{id:'ch-random', g:'Tiempo', t:'random()', l:11,
 d:'Da un número al azar entre un mínimo (incluido) y un máximo (sin incluir). Sirve para esperas que no se puedan adivinar.',
 c:`long espera = random(2000, 5000);  // entre 2 y 4,999 s
// randomSeed(analogRead(34)); al inicio, para que cambie en cada arranque`},

/* ---------- Entradas digitales ---------- */
{id:'ch-pullup', g:'Botones y entradas', t:'INPUT_PULLUP', l:11,
 d:'Activa una resistencia interna que sube el pin a 3,3 V. Sin pulsar lee <code>HIGH</code>; al pulsar (botón a GND) lee <code>LOW</code>. Los pines 34 a 39 no la tienen.',
 c:`pinMode(BTN, INPUT_PULLUP);

bool pulsado = digitalRead(BTN) == LOW;   // al revés de lo que parece`},
{id:'ch-flanco', g:'Botones y entradas', t:'Detección de flanco', l:11,
 d:'Reaccionar solo en el instante en que el botón <b>cambia</b> de suelto a pulsado, no todo el rato mientras está apretado. Comparas la lectura de ahora con la anterior.',
 c:`int antes = HIGH;

void loop() {
  int ahora = digitalRead(BTN);
  if (antes == HIGH && ahora == LOW) {   // acaba de pulsarse
    contador++;
  }
  antes = ahora;
  delay(10);                              // quita rebotes
}`},
{id:'ch-estados', g:'Botones y entradas', t:'Máquina de estados', l:11,
 d:'Una variable dice en qué modo está el programa y cada evento (un clic, un tiempo) lo hace pasar al siguiente. Con un <code>enum</code> y un <code>switch</code> queda muy claro.',
 c:`enum Modo { OFF, ON, BLINK };
Modo modo = OFF;

void loop() {
  if (clic()) modo = (Modo)((modo + 1) % 3);
  switch (modo) {
    case OFF:   digitalWrite(LED, LOW);  break;
    case ON:    digitalWrite(LED, HIGH); break;
    case BLINK: parpadear();            break;
  }
}`},
{id:'ch-keypad', g:'Botones y entradas', t:'Teclado matricial', l:25,
 d:'16 teclas con solo 8 cables: 4 filas y 4 columnas. La librería <code>Keypad</code> activa una columna cada vez y mira qué fila responde (barrido). En tus pines 34–39 no hay pull-up interno, así que una subclase lo cambia por <code>INPUT</code> (el 10 kΩ va por fuera).',
 c:`class KeypadNoPullup : public Keypad {
public:
  using Keypad::Keypad;
  void pin_mode(byte pin, byte mode) override {
    if (pin >= 34 && mode == INPUT_PULLUP) mode = INPUT;
    pinMode(pin, mode);
  }
};

char k = kp.getKey();      // 0 si no hay tecla nueva
if (k) Serial.println(k);`},

/* ---------- Salidas y PWM ---------- */
{id:'ch-arrays', g:'Salidas y PWM', t:'Arrays de pines', l:10,
 d:'Guardar varios pines (o notas, o tiempos) en una lista para recorrerlos con un <code>for</code> en vez de repetir el código. Dos arrays del mismo tamaño pueden ir "en paralelo": la posición <code>i</code> de uno va con la <code>i</code> del otro.',
 c:`const byte LEDS[] = {23, 22, 21, 19, 18};
const int N = sizeof(LEDS);

for (int i = 0; i < N; i++) pinMode(LEDS[i], OUTPUT);

// en paralelo: nota[i] dura dur[i]
int nota[] = {262, 294, 330};
int dur[]  = {250, 250, 500};`},
{id:'ch-pwm', g:'Salidas y PWM', t:'PWM con analogWrite', l:12,
 d:'El pin se enciende y apaga muy rápido; el tiempo que pasa encendido (de 0 a 255) decide el brillo de un LED o la velocidad de un motor.',
 c:`analogWrite(LED, 0);     // apagado
analogWrite(LED, 64);    // un 25 %
analogWrite(LED, 255);   // a tope`},
{id:'ch-rgb', g:'Salidas y PWM', t:'Mezcla de colores RGB', l:12,
 d:'Un LED RGB son tres LEDs. Con un PWM distinto en cada pata mezclas cualquier color, como con pintura de luz.',
 c:`void color(int r, int g, int b) {
  analogWrite(PIN_R, r);
  analogWrite(PIN_G, g);
  analogWrite(PIN_B, b);
}
color(255, 120, 0);   // naranja`},
{id:'ch-gamma', g:'Salidas y PWM', t:'Corrección gamma', l:12,
 d:'El ojo no ve el brillo en línea recta: del 0 al 50 % parece cambiar mucho y luego casi nada. Elevar a 2,2 reparte el cambio para que se vea uniforme.',
 c:`// bright va de 0 a 100
analogWrite(LED, round(255 * pow(bright / 100.0, 2.2)));`},
{id:'ch-tone', g:'Salidas y PWM', t:'tone() y frecuencias', l:14,
 d:'Hace sonar el zumbador pasivo a una frecuencia (Hz) durante un tiempo. Cada nota es una frecuencia: el La central son 440 Hz.',
 c:`tone(BUZ, 440, 300);   // La durante 300 ms
delay(350);            // tone no espera: deja un hueco
noTone(BUZ);`},

/* ---------- Lecturas analógicas ---------- */
{id:'ch-analogread', g:'Lecturas analógicas', t:'analogRead (ADC de 12 bits)', l:13,
 d:'Convierte la tensión del pin (0 a 3,3 V) en un número de 0 a 4095. Usa los pines de ADC1 (32 a 39): los de ADC2 no leen con el Wi-Fi encendido.',
 c:`int v = analogRead(34);            // 0 … 4095
float volt = v * 3.3 / 4095;`},
{id:'ch-map', g:'Lecturas analógicas', t:'map()', l:13,
 d:'Pasa un número de un rango a otro con una regla de tres. Ojo: trabaja con enteros y no recorta lo que se salga.',
 c:`int brillo = map(analogRead(34), 0, 4095, 0, 255);
int angulo = map(x, 0, 4095, 0, 180);`},
{id:'ch-constrain', g:'Lecturas analógicas', t:'constrain()', l:13,
 d:'Recorta un valor para que no salga de un mínimo y un máximo. Va muy bien después de <code>map()</code> o de una cuenta.',
 c:`x = constrain(x, 0, 127);          // nunca fuera de la pantalla
float ang = constrain(a, -45, 45);`},
{id:'ch-zona', g:'Lecturas analógicas', t:'Zona muerta', l:25,
 d:'El joystick en reposo no lee exactamente el centro (≈2048), sino algo que baila. Se ignoran los valores cerca del centro para que nada se mueva solo.',
 c:`int x = analogRead(JX) - 2048;     // -2048 … +2047
if (abs(x) < 200) x = 0;          // zona muerta`},

/* ---------- Comunicación ---------- */
{id:'ch-serial', g:'Comunicación', t:'Monitor serie', l:9,
 d:'La placa te escribe mensajes por el USB. Es tu forma de ver qué pasa dentro del programa. La velocidad debe coincidir con <code>monitor_speed</code> en platformio.ini.',
 c:`void setup() { Serial.begin(115200); }

Serial.println("Hola");
Serial.printf("x = %d, t = %.1f\\n", x, t);`},
{id:'ch-i2c', g:'Comunicación', t:'I2C (SDA 21, SCL 22)', l:19,
 d:'Un bus de 2 cables donde cuelgan varios dispositivos, cada uno con su dirección (la OLED es 0x3C, el GY-6500 es 0x68). Primero arrancas el bus y luego cada dispositivo.',
 c:`Wire.begin(21, 22);                     // SDA, SCL
oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
imu.begin();                            // 0x68, el mismo bus`},
{id:'ch-595', g:'Comunicación', t:'74HC595 y shiftOut', l:18,
 d:'Le mandas 8 bits por un solo cable (DATA) al ritmo del reloj (CLOCK) y, al subir LATCH, aparecen todos a la vez en sus 8 salidas.',
 c:`digitalWrite(LATCH, LOW);
shiftOut(DATA, CLOCK, MSBFIRST, patron);   // 8 bits, uno a uno
digitalWrite(LATCH, HIGH);                 // ¡ahora!`},
{id:'ch-mux', g:'Comunicación', t:'Multiplexado', l:18,
 d:'En el display de 4 dígitos solo se enciende uno cada vez, pero tan rápido (cada pocos ms) que el ojo los ve todos a la vez.',
 c:`for (int d = 0; d < 4; d++) {
  mostrar(NUM[cifra[d]]);      // segmentos de este dígito
  digitalWrite(DIG[d], LOW);   // enciende solo este
  delay(3);
  digitalWrite(DIG[d], HIGH);
}`},

/* ---------- Pantalla OLED ---------- */
{id:'ch-oled', g:'Pantalla OLED', t:'Dibujar en la OLED', l:19,
 d:'Dibujas en una memoria (borrar, puntos, texto…) y al final <code>display()</code> la manda entera a la pantalla. Para animar: borrar, dibujar y mostrar en cada vuelta.',
 c:`oled.clearDisplay();
oled.setTextColor(SSD1306_WHITE);
oled.setCursor(0, 0);
oled.print("Hola");
oled.fillCircle(x, y, 3, SSD1306_WHITE);
oled.display();                 // sin esto no ves nada`},
{id:'ch-rebote', g:'Pantalla OLED', t:'Rebotes: invertir la velocidad', l:19,
 d:'Una bola tiene posición y velocidad. Si al moverse se sale del borde, le cambias el signo a la velocidad y vuelve hacia dentro.',
 c:`x += vx;  y += vy;
if (x < 0 || x > 127) vx = -vx;
if (y < 0 || y > 63)  vy = -vy;`},

/* ---------- Sensor de movimiento ---------- */
{id:'ch-registros', g:'Sensor GY-6500', t:'Registros del GY-6500', l:20,
 d:'El sensor guarda sus datos en "cajones" numerados (registros). Se le pregunta por I2C qué hay en cada uno. <code>WHO_AM_I</code> sirve para comprobar que responde.',
 c:`if (!imu.begin()) {
  Serial.printf("No encontrado (WHO_AM_I = 0x%02X)\\n", imu.whoAmI());
}
IMUData d;
if (imu.readValues(d)) {      // d.accelX, d.accelY, d.accelZ…
  Serial.println(d.accelX);
}`},
{id:'ch-offset', g:'Sensor GY-6500', t:'Calibración (offset)', l:20,
 d:'Con la placa quieta, el sensor no da 0 exacto. Al arrancar tomas varias lecturas, haces la media y la restas siempre después.',
 c:`long sumX = 0; IMUData d;
for (int i = 0; i < 100; i++) { imu.readValues(d); sumX += d.accelX; delay(5); }
baseX = (float) sumX / 100;

float ax = (d.accelX - baseX) / 16384.0;   // en g`},
{id:'ch-atan2', g:'Sensor GY-6500', t:'atan2: de aceleración a ángulo', l:20,
 d:'Con la placa quieta solo actúa la gravedad. Cómo se reparte entre los ejes dice cuánto está inclinada. <code>atan2</code> da el ángulo en radianes.',
 c:`float angX = atan2(ax, az) * 180 / PI;   // en grados`},
{id:'ch-filtro', g:'Sensor GY-6500', t:'Filtro paso bajo', l:20,
 d:'Una media que se mueve: el valor nuevo cuenta solo un poco (aquí un 10 %). Quita los temblores a cambio de reaccionar algo más despacio.',
 c:`angXf = 0.9 * angXf + 0.1 * angX;`},

/* ---------- Motores ---------- */
{id:'ch-servo', g:'Motores', t:'Servo con ESP32Servo', l:23,
 d:'Le dices un ángulo (0 a 180) y va solo. En el ESP32 se usa la librería ESP32Servo; el SG90 necesita los pulsos de 500 a 2400 µs para recorrer todo el ángulo. Si tiembla o zumba en un extremo, está contra su tope: no le pidas tanto.',
 c:`#include <ESP32Servo.h>
Servo s;

s.attach(13, 500, 2400);   // pin, pulso mínimo y máximo
s.write(90);               // al centro`},
{id:'ch-puenteh', g:'Motores', t:'Puente H (L293D)', l:22,
 d:'Dos pines eligen el sentido (uno alto y otro bajo) y un PWM en EN elige la velocidad. Nunca muevas un motor directamente desde un pin.',
 c:`digitalWrite(IN1, HIGH);   // hacia un lado
digitalWrite(IN2, LOW);
analogWrite(EN, 180);      // velocidad 0 … 255`},
{id:'ch-gnd', g:'Motores', t:'GND común', l:22,
 d:'Si el motor va con otra fuente (pila, módulo de alimentación), su GND tiene que unirse al GND del ESP32. Si no, las señales no tienen una referencia común y no funcionan.',
 c:`// En el montaje, no en el código:
// GND de la fuente ── GND del L293D ── GND del ESP32`}
];
