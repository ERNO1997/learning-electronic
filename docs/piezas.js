/* Las piezas: lo que sale en "Tu kit" y la página de cada una (#k-<id>).
   Para añadir una pieza nueva solo hace falta un bloque aquí (y, si quieres, su dibujo en kit-art.js).

   Obligatorio:
     id    nombre corto, sin espacios: la página será #k-id
     n     nombre de la pieza            d   qué es, en una frase
   Opcional:
     l     lecciones donde aparece, como texto: '13, 25'
     kit   false si no venía en el kit (sale en "Comprado aparte")
     pr    /expresión/ que encuentra los proyectos que la usan, por el nombre de sus piezas (proyectos.js)
     how   ['párrafo', …]  cómo funciona          pins  [['pata', 'qué hace'], …]
     tips  ['…', …]        ojo con esto
     from  [{l: lección, w: true | /filtro de filas/, c: [índices de sus códigos]}]
           toma la tabla de conexiones y el código de esa lección (L en index.html), sin copiarlos
     code  [['título', `código`], …]  ejemplos propios

   Ejemplo mínimo:
     {id:'bme280', kit:false, n:'Sensor BME280', d:'Temperatura, humedad y presión por I2C'},
*/
window.PIEZAS = [
{id:'esp32', n:'Placa ESP32 (USB-C, CP2102)', d:'El cerebro: un pequeño ordenador con Wi-Fi y Bluetooth. En la Parte 1 hace de pila', l:'2, 6, 9',
 how:['Un ordenador entero en una placa del tamaño de un dedo: procesador de dos núcleos, memoria, Wi-Fi y Bluetooth. Lo programas por el USB-C y luego funciona solo, con el USB o con otra fuente.',
  'Sus pines (GPIO) son la forma de hablar con el mundo: pueden poner 3,3 V o 0 V (salida), mirar si les llega tensión (entrada), leer tensiones intermedias (analógico) o hablar con otros chips (I2C, SPI).',
  'El chip CP2102 es el "traductor" entre el USB de tu ordenador y el ESP32. Por eso tu ordenador lo ve como un puerto serie.'],
 pins:[['3V3','Salida de 3,3 V para alimentar sensores'],['VIN / 5 V','Los 5 V que llegan del USB'],['GND','0 V, el − de todo'],['D2…D33','Pines de entrada y salida'],['D34, D35, VP, VN','Solo entrada, sin pull-up interno'],['EN y BOOT','Botones de reinicio y de modo de carga']],
 tips:['Sus pines trabajan a <b>3,3 V</b>: si les llegan 5 V se pueden estropear.','Cada pin da como mucho unos 20 mA: suficiente para un LED, nunca para un motor.','Los pines 6 a 11 están ocupados por la memoria interna: no los uses.'],
 from:[{l:9, c:[0]}]},
{id:'protoboard', n:'Protoboard de 400 puntos ×2', d:'Placa para montar sin soldar', l:'6',
 how:['Una placa llena de agujeros con tiras de metal por dentro. Lo que pinchas en la misma tira queda unido, sin soldar.',
  'En la zona central, cada columna de 5 agujeros es una tira; el canal del medio separa las dos mitades. En los laterales, las filas largas marcadas con rojo (+) y azul (−) son los raíles de alimentación.'],
 pins:[['Columna de 5','Unidos entre sí'],['Canal central','Separa las dos mitades: ahí va el chip'],['Raíl rojo (+)','Para la tensión de alimentación'],['Raíl azul (−)','Para GND']],
 tips:['En algunas protoboards los raíles están cortados por la mitad: si algo no llega, pon un puente.','El ESP32 es ancho: pon las dos protoboards juntas y la placa a caballo entre las dos.','Dos patas de una pieza nunca en la misma columna: quedarían unidas.']},
{id:'cables', n:'Cables de puente ×65 y Dupont hembra-macho ×10', d:'Las conexiones', l:'6',
 how:['Los cables de puente (macho-macho) unen agujeros de la protoboard. Los Dupont hembra-macho van de un pin macho (el de un módulo o el del ESP32) a la protoboard.',
  'El color no cambia nada eléctricamente, pero úsalo siempre igual: rojo para +, negro o marrón para GND y otros colores para señales. Te ahorrará muchos errores.'],
 tips:['Si un montaje falla sin motivo, cambia los cables: a veces uno está roto por dentro.','Cables cortos y ordenados: un montaje limpio se revisa en segundos.']},
{id:'led', n:'LEDs de 5 colores ×25', d:'Luces pequeñas con polaridad: la pata larga va al +', l:'6', pr:/^LEDs?\b(?! RGB)/,
 how:['Un diodo que da luz: deja pasar la corriente en un solo sentido y, al pasar, brilla.',
  'Siempre lleva una <b>resistencia</b> en serie (220 Ω con 3,3 V) que limita la corriente. Sin ella, el LED pide toda la que puede y se quema, o daña el pin.'],
 pins:[['Pata larga (ánodo, +)','Hacia el pin o el +'],['Pata corta (cátodo, −)','Hacia GND. El borde de la cápsula es plano en este lado']],
 tips:['Si no se enciende, dale la vuelta: es lo más habitual.','Un pin da para un LED o dos; para muchos usa un transistor o el 74HC595.'],
 from:[{l:10, w:true, c:[0]}]},
{id:'rgb', n:'LED RGB ×2', d:'Tres LEDs (rojo, verde, azul) en una cápsula', l:'12', pr:/RGB/,
 how:['Tres LEDs (rojo, verde y azul) en una sola cápsula que comparten una pata. Con un PWM distinto en cada color mezclas cualquier color.',
  'El de tu kit es de <b>cátodo común</b>: la pata más larga va a GND y cada color se enciende poniendo su pin en alto.'],
 pins:[['R','Rojo, con su resistencia de 220 Ω'],['Común (la más larga)','A GND'],['G','Verde, con su 220 Ω'],['B','Azul, con su 220 Ω']],
 tips:['Una resistencia para cada color, no una sola compartida.','Si los colores salen al revés (255 apaga), tu LED es de ánodo común: la pata larga va a 3V3.'],
 from:[{l:12, w:/^RGB/}],
 code:[['Mezclar colores', String.raw`const int R = 25, G = 26, B = 27;

void color(int r, int g, int b) {
  analogWrite(R, r);
  analogWrite(G, g);
  analogWrite(B, b);
}

void setup() {}

void loop() {
  color(255, 0, 0);   delay(800);   // rojo
  color(0, 255, 0);   delay(800);   // verde
  color(0, 0, 255);   delay(800);   // azul
  color(255, 120, 0); delay(800);   // naranja
}`]]},
{id:'resistencia', n:'Resistencias (10 valores)', d:'Frenan la corriente y forman divisores de tensión', l:'4',
 how:['Frena la corriente, como un tubo estrecho frena el agua. Su valor se mide en ohmios (Ω): más ohmios, menos corriente.',
  'El valor va pintado con bandas de colores. Con la ley de Ohm (V = I × R) eliges cuál necesitas. Dos resistencias en serie forman un <b>divisor de tensión</b>, que sirve para leer sensores o bajar de 5 V a 3,3 V.'],
 pins:[['Las dos patas','Iguales: da igual cómo la pongas']],
 tips:['220 Ω para LEDs, 1 kΩ para la base de un transistor y 10 kΩ para pull-ups y divisores son las que más usarás.','Si dudas del color, mídela con el polímetro.']},
{id:'pulsador', n:'Pulsadores ×5', d:'Unen el circuito solo mientras los aprietas', l:'7, 11', pr:/Pulsador/,
 how:['Une sus dos lados solo mientras lo aprietas. Al soltarlo, un muelle lo abre.',
  'Para leerlo, un lado va a un pin y el otro a GND, con <code>INPUT_PULLUP</code>: suelto lee <code>HIGH</code> y pulsado lee <code>LOW</code>.'],
 pins:[['4 patas','Unidas por parejas: las que miran hacia el mismo lado del canal están siempre unidas. Usa dos opuestas en diagonal y no fallarás']],
 tips:['Al pulsar, el contacto "rebota" unos milisegundos: espera 10–20 ms o detecta el flanco.','Ponlo a caballo sobre el canal central de la protoboard.'],
 from:[{l:11, w:/pulsador|diagonal/i, c:[0]}]},
{id:'potenciometro', n:'Potenciómetro de 10 kΩ', d:'Resistencia que cambias girando una rueda', l:'7, 13', pr:/Potenci/,
 how:['Una resistencia con una pata móvil (el patín) que se desliza al girar la rueda. Entre los extremos siempre hay 10 kΩ; el patín toma una parte.',
  'Si pones 3V3 y GND en los extremos, el patín da una tensión entre 0 y 3,3 V según lo gires: un divisor de tensión que mueves con la mano.'],
 pins:[['Extremos','3V3 y GND (da igual cuál)'],['Central (patín)','A un pin analógico, como el 34']],
 tips:['Usa pines de ADC1 (32 a 39) para leerlo.','Si gira "al revés", intercambia los dos extremos.'],
 from:[{l:13, w:/^Potenci/, c:[0]}]},
{id:'ldr', n:'Fotorresistencias ×2', d:'Resistencia que baja con la luz', l:'7, 13',
 how:['Una resistencia que baja con la luz: a oscuras tiene mucha resistencia y con luz, poca.',
  'El ESP32 no mide resistencias, sino tensiones. Por eso se pone con una resistencia de 10 kΩ formando un divisor: el punto medio sube o baja con la luz.'],
 pins:[['Las dos patas','Iguales, sin polaridad']],
 tips:['Tapa y destapa con la mano para ver el rango real de tu habitación antes de fijar umbrales.'],
 from:[{l:13, w:/fotorres|Divisor|Punto medio/i}],
 code:[['Leer la luz', String.raw`const int LUZ = 35;              // punto medio del divisor

void setup() { Serial.begin(115200); }

void loop() {
  int v = analogRead(LUZ);         // 0 … 4095: más luz, más alto
  Serial.println(v);
  delay(200);
}`]]},
{id:'diodo', n:'Diodos rectificadores ×2', d:'Válvula de un solo sentido; protege de picos', l:'7, 21',
 how:['Una válvula antirretorno: deja pasar la corriente en un sentido y la bloquea en el otro. Al pasar "se come" unos 0,7 V.',
  'Se usa para proteger: si un motor o un relé devuelve un pico de tensión al apagarse, el diodo lo desvía antes de que llegue al transistor.'],
 pins:[['Ánodo','El lado sin raya'],['Cátodo','El lado de la raya plateada']],
 tips:['La raya de la pieza es la raya del símbolo.','Junto a una bobina (relé, motor) va "al revés": cátodo hacia el +.']},
{id:'termistor', n:'Termistor', d:'Resistencia que cambia con la temperatura', l:'13',
 how:['Una resistencia que cambia con la temperatura. El de tu kit es NTC: baja al calentarse.',
  'Como la fotorresistencia, se lee con un divisor de tensión y un pin analógico. Para pasar a grados hace falta una fórmula, pero para saber si "hace más calor" basta con mirar si el número sube.'],
 pins:[['Las dos patas','Iguales, sin polaridad']],
 tips:['Si quieres grados de verdad sin cuentas, el DHT11 te los da directamente.']},
{id:'zumbador', n:'Zumbador activo y pasivo', d:'El activo pita solo; el pasivo toca notas', l:'14', pr:/Zumbador/,
 how:['El <b>activo</b> lleva un oscilador dentro: le das tensión y pita, siempre con la misma nota. El <b>pasivo</b> es solo el altavoz: tú le mandas la frecuencia con <code>tone()</code> y toca la nota que quieras.',
  'Por fuera se parecen: el activo suele llevar una pegatina y por debajo está cerrado; el pasivo deja ver la placa verde.'],
 pins:[['+ (pata larga o marcada)','Al pin'],['−','A GND']],
 tips:['Si con <code>tone()</code> suena igual en todas las notas, tienes el activo.'],
 from:[{l:14, w:true, c:[0]}]},
{id:'tilt', n:'Interruptor de bola (tilt)', d:'Se cierra o se abre según la inclinación', l:'15',
 how:['Un tubito con una bola de metal dentro. Si está derecho, la bola toca los dos contactos y el circuito se cierra; al inclinarlo, la bola rueda y se abre.',
  'Se lee como un pulsador: una pata al pin con <code>INPUT_PULLUP</code> y la otra a GND.'],
 pins:[['Las dos patas','Iguales, sin polaridad']],
 tips:['Rebota mucho al moverse: filtra la lectura o espera un poco antes de decidir.'],
 from:[{l:15, w:/^Tilt/, c:[0]}]},
{id:'pir', n:'Sensor PIR HC-SR501', d:'Detecta movimiento de cosas calientes', l:'15',
 how:['Detecta cambios de calor infrarrojo: una persona o un animal que se mueve delante. La cúpula blanca es una lente que divide la vista en zonas.',
  'Su salida es digital: HIGH cuando ve movimiento y LOW cuando no. Dentro ya lleva la electrónica que decide.'],
 pins:[['VCC','A 5 V (VIN)'],['OUT','Al pin, da 3,3 V: es seguro'],['GND','A GND']],
 tips:['Necesita unos 30–60 s para estabilizarse al encenderlo.','Sus dos tornillos naranjas ajustan la sensibilidad y cuánto tiempo mantiene la salida en HIGH.'],
 from:[{l:15, w:/^PIR/}],
 code:[['¿Hay alguien?', String.raw`const int PIR = 27, LED = 23;

void setup() {
  pinMode(PIR, INPUT);
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, digitalRead(PIR));   // luz mientras detecta
}`]]},
{id:'dht11', n:'Sensor DHT11', d:'Temperatura y humedad', l:'16',
 how:['Mide temperatura y humedad y te las manda ya en números por un solo cable, con un "idioma" propio que entiende la librería DHT.',
  'Es lento: da una lectura nueva como mucho cada segundo o dos.'],
 pins:[['S','Datos, al pin'],['+','A 3V3'],['−','A GND']],
 tips:['Si lees <code>NaN</code>, revisa el cable de datos y espera 2 s entre lecturas.','Precisión: ±2 °C y ±5 % de humedad. Para un termómetro de casa, de sobra.'],
 from:[{l:16, w:true, c:[0]}]},
{id:'ultrasonico', n:'Sensor ultrasónico', d:'Mide distancias con eco', l:'17',
 how:['Como un murciélago: un "ojo" (Trig) suelta un pitido que no oyes y el otro (Echo) espera el eco. Por el tiempo que tarda en volver calculas la distancia.',
  'El sonido recorre unos 343 m/s: cada centímetro de distancia son unos 58 µs de ida y vuelta.'],
 pins:[['VCC','A 5 V (VIN)'],['Trig','Al pin: un pulso de 10 µs dispara la medida'],['Echo','Da 5 V: pásalo por un divisor (1 kΩ y 2 kΩ) antes del pin'],['GND','A GND']],
 tips:['<b>Echo da 5 V</b>: sin el divisor puedes dañar el pin del ESP32.','Mide bien entre 2 cm y unos 4 m, mejor contra superficies duras y planas.'],
 from:[{l:17, w:true, c:[0]}]},
{id:'display7', n:'Display de 7 segmentos de 1 y 4 dígitos', d:'LEDs con forma de número', l:'18', pr:/Display/,
 how:['Siete LEDs con forma de barra (a, b, c, d, e, f, g) más el punto. Encendiendo unos u otros dibujas cualquier número.',
  'En el de 4 dígitos los segmentos están compartidos: se enciende un dígito cada vez, muy rápido, y el ojo los ve todos (multiplexado).'],
 pins:[['a…g y dp','Un segmento cada uno, con su resistencia'],['Común','A GND (cátodo común) o a 3V3 (ánodo común)'],['D1…D4 (4 dígitos)','Eligen qué dígito se enciende']],
 tips:['Necesitas 8 pines por dígito: por eso se usa con el 74HC595.'],
 from:[{l:18, w:/display|Segmentos|Punto decimal/i, c:[0]}]},
{id:'hc595', n:'74HC595', d:'Convierte 3 cables en 8 salidas', l:'18', pr:/74HC595/,
 how:['Un chip que convierte 3 cables en 8 salidas. Le mandas 8 bits uno detrás de otro (DATA) al ritmo de un reloj (CLOCK) y, al subir LATCH, salen todos a la vez.',
  'Es como una cinta de 8 cajas: vas metiendo cajas por un lado y, cuando están todas, abres el escaparate.'],
 pins:[['14 (DS)','Datos'],['11 (SH_CP)','Reloj'],['12 (ST_CP)','Latch'],['Q0…Q7 (15, 1–7)','Las 8 salidas'],['16 y 10','A 3V3'],['8 y 13','A GND']],
 tips:['La muesca marca el lado del pin 1.','Cada salida da poca corriente: LEDs con su resistencia, nada más.'],
 from:[{l:18, w:/^595/, c:[0]}]},
{id:'oled', n:'Pantalla OLED de 0,96"', d:'Pantalla de 128 × 64 puntos por I2C', l:'19', pr:/OLED/,
 how:['Una pantalla de 128 × 64 puntos que brillan por sí solos: no tiene luz de fondo, por eso se ve tan negra.',
  'Se comunica por I2C, con solo dos cables (SDA y SCL) que puede compartir con otros chips. Su dirección suele ser 0x3C.'],
 pins:[['VCC','A 3V3'],['GND','A GND'],['SCL','Al GPIO 22'],['SDA','Al GPIO 21']],
 tips:['Si no ves nada, el escáner I2C de la lección 19 te dice si responde y en qué dirección.','Dibujas en memoria y al final <code>display()</code>: sin esa línea, no aparece nada.'],
 from:[{l:19, w:true, c:[1]}]},
{id:'gy6500', n:'Módulo GY-6500', d:'Acelerómetro y giroscopio', l:'20', pr:/GY-6500/,
 how:['Un acelerómetro (mide la gravedad y los empujones en 3 ejes) y un giroscopio (mide lo rápido que gira) en un solo chip.',
  'Habla por I2C en la dirección 0x68. Con la placa quieta, el acelerómetro marca 1 g hacia abajo: así sabes cuánto está inclinada.'],
 pins:[['VCC','A 3V3'],['GND','A GND'],['SDA / SCL','A 21 y 22, compartidos con la OLED'],['AD0','A GND: dirección 0x68']],
 tips:['Al arrancar está dormido: hay que despertarlo escribiendo en su registro de energía.','Calibra con la placa quieta y resta ese valor siempre.'],
 from:[{l:20, w:true, c:[2]}]},
{id:'pn2222', n:'Transistores PN2222 ×2', d:'Interruptor electrónico', l:'21',
 how:['Un grifo electrónico: una corriente pequeña en la base (B) deja pasar una grande del colector (C) al emisor (E).',
  'Así un pin del ESP32, que da unos pocos mA, puede encender algo que necesita mucho más: un relé, una tira de LEDs o un motor pequeño.'],
 pins:[['E (emisor)','A GND'],['B (base)','Al pin, con una resistencia de 1 kΩ'],['C (colector)','A la carga, que va al +']],
 tips:['Con la cara plana mirándote y las patas abajo: E, B, C de izquierda a derecha.','Con una bobina (relé, motor), añade un diodo de protección.'],
 from:[{l:21}]},
{id:'rele', n:'Módulo de relé (S, +, −)', d:'Interruptor mecánico movido por un electroimán, con su transistor y su diodo', l:'21',
 how:['Un interruptor mecánico movido por un electroimán. El ESP32 solo mueve el imán, y el contacto del relé, separado, puede encender algo de otro circuito.',
  'El módulo ya trae el transistor y el diodo dentro: basta con un pin. Se oye un "clic" al cambiar.'],
 pins:[['S','Al pin'],['+','A 5 V (VIN)'],['−','A GND'],['COM','Tornillo común'],['NO','Unido a COM cuando el relé se activa'],['NC','Unido a COM cuando está en reposo']],
 tips:['En este curso solo baja tensión: <b>nunca</b> enchufes de casa.','Si el relé no hace clic con 3,3 V, prueba a alimentar el módulo con 5 V.'],
 from:[{l:21, w:true, c:[0]}]},
{id:'alimentacion', n:'Módulo de alimentación y pila de 9 V', d:'5 V y 3,3 V extra para motores', l:'22',
 how:['Se pincha en un extremo de la protoboard y pone 5 V o 3,3 V en sus raíles, sacados de la pila de 9 V o de un USB.',
  'Sirve para separar la energía de los motores de la del ESP32: los motores piden mucha corriente y dan tirones que pueden reiniciar la placa.'],
 pins:[['Puentes amarillos','Eligen 5 V o 3,3 V en cada raíl'],['Conector redondo','Para la pila de 9 V'],['Botón','Enciende y apaga']],
 tips:['Une siempre su GND con el GND del ESP32.','Una pila de 9 V dura poco con motores: para pruebas largas, mejor el USB.']},
{id:'l293d', n:'L293D', d:'Controla el sentido y la velocidad de motores', l:'22', pr:/L293D/,
 how:['Un puente H doble: deja que el ESP32 controle el sentido y la velocidad de dos motores DC, sin que la corriente del motor pase por sus pines.',
  'Dos entradas (IN1, IN2) eligen el sentido y un PWM en EN elige la velocidad. Lleva los diodos de protección dentro.'],
 pins:[['1 (EN1)','Velocidad, PWM'],['2 y 7 (IN1, IN2)','Sentido'],['3 y 6 (OUT1, OUT2)','Al motor'],['4, 5, 12, 13','A GND'],['16 (VCC1)','Lógica, 5 V'],['8 (VCC2)','Motores, 5 V de la fuente']],
 tips:['La muesca marca el lado del pin 1.','Si se calienta mucho, el motor pide demasiado: no lo dejes bloqueado.'],
 from:[{l:22, w:true, c:[0]}]},
{id:'motor', n:'Motor de 3–6 V con aspa', d:'Motor DC: el ventilador', l:'22', pr:/Motor/,
 how:['Gira mientras le das tensión; si inviertes los cables, gira al revés. Más tensión, más rápido.',
  'Pide mucha más corriente de la que da un pin, y al apagarse devuelve un pico de tensión. Por eso siempre va con un driver (L293D o transistor y diodo).'],
 pins:[['Dos cables','Sin polaridad: el orden decide el sentido']],
 tips:['<b>Nunca</b> directamente a un pin del ESP32.','Usa la fuente externa y une los GND.'],
 from:[{l:22, w:/OUT1|motor/i}]},
{id:'servo', n:'Servo SG90', d:'Motor que va a un ángulo exacto', l:'23', pr:/Servo/,
 how:['Un motor con engranajes y un sensor de posición dentro. Le dices un ángulo (0 a 180°) con un pulso y él solo va y se queda ahí.',
  'Lo que cuenta es lo que dura el pulso: unos 500 µs es 0° y unos 2400 µs es 180°, repetido 50 veces por segundo.'],
 pins:[['Naranja','Señal, al pin'],['Rojo','A 5 V'],['Marrón','A GND común']],
 tips:['Al moverse da tirones de corriente: mejor alimentarlo desde el módulo de alimentación.','No lo fuerces con la mano: los engranajes son de plástico.'],
 from:[{l:23, w:true, c:[0]}]},
{id:'paso', n:'Motor paso a paso y placa ULN2003', d:'Motor que gira pasos exactos', l:'24',
 how:['Gira a pasos exactos: tiene varias bobinas que se activan en orden y el eje avanza un poquito con cada una. Sabe cuánto ha girado sin ningún sensor.',
  'El 28BYJ-48 da unos 2048 pasos por vuelta. La placa ULN2003 es la que da la corriente a sus bobinas; sus 4 LEDs muestran cuál está activa.'],
 pins:[['IN1…IN4','A 4 pines del ESP32'],['+ y −','A 5 V de la fuente y GND común'],['Conector blanco','El motor']],
 tips:['Si vibra sin girar, revisa el orden de IN1 a IN4.','Es lento pero preciso: ideal para agujas, persianas o relojes.'],
 from:[{l:24, w:true, c:[0]}]},
{id:'joystick', n:'Joystick', d:'Dos potenciómetros y un pulsador', l:'25', pr:/Joystick/,
 how:['Dos potenciómetros (eje X y eje Y) y un pulsador debajo de la palanca. En reposo, cada eje da la mitad de la tensión.',
  'Se lee con <code>analogRead</code>: unos 2048 en el centro, 0 en un extremo y 4095 en el otro.'],
 pins:[['+5V','A 3V3, para que no pase de 3,3 V'],['GND','A GND'],['VRx / VRy','A pines analógicos (34 y 35)'],['SW','El pulsador, con INPUT_PULLUP']],
 tips:['El centro "baila" un poco: usa una zona muerta.','SW no tiene pull-up: si usas el 34 o el 35, ponle una resistencia de 10 kΩ a 3V3.'],
 from:[{l:25, w:/^Joystick/, c:[0]}]},
{id:'teclado', n:'Teclado de membrana', d:'16 teclas en matriz', l:'25', pr:/Teclado/,
 how:['16 teclas en una rejilla de 4 filas y 4 columnas. Cada tecla une su fila con su columna.',
  'El programa activa una columna cada vez y mira qué fila responde: así sabe qué tecla pulsas usando solo 8 cables (barrido).'],
 pins:[['4 primeros cables','Filas'],['4 últimos cables','Columnas']],
 tips:['La librería Keypad hace el barrido por ti.','Si una fila entera no responde, revisa ese cable: el conector es delicado.'],
 from:[{l:25, w:/^Teclado/, c:[1]}]},
{id:'ir', n:'Receptor IR, emisor IR y mando', d:'Comunicación por luz invisible', l:'26',
 how:['El mando parpadea una luz infrarroja (invisible) con un código distinto para cada botón. El receptor la recoge y te da los pulsos ya limpios.',
  'La librería IRremote convierte esos pulsos en un número por botón. El emisor IR es un LED infrarrojo: con él, tu ESP32 se convierte en el mando.'],
 pins:[['Receptor: S','Señal, al pin'],['Receptor: +','A 3V3'],['Receptor: −','A GND'],['Emisor','Como un LED, con su resistencia']],
 tips:['Mira el emisor con la cámara del móvil: verás la luz que tus ojos no ven.','Apunta el mando al receptor; la luz del sol fuerte lo confunde.'],
 from:[{l:26, w:true, c:[0]}]},
{id:'rfid', n:'Lector RFID RC522', d:'Lee tarjetas sin contacto', l:'27',
 how:['Lee tarjetas y llaveros sin tocarlos. La antena del lector da energía a la tarjeta por radio y la tarjeta le responde con su número (UID).',
  'Se comunica por SPI, un bus de 4 cables más rápido que el I2C.'],
 pins:[['3.3V','A 3V3, ¡nunca 5 V!'],['SDA (SS)','GPIO 33'],['SCK / MOSI / MISO','GPIO 18, 23 y 19'],['RST','GPIO 27'],['GND','A GND'],['IRQ','Sin conectar']],
 tips:['Alimentarlo a 5 V lo estropea.','La tarjeta tiene que estar a unos pocos centímetros.'],
 from:[{l:27, w:true, c:[0]}]}
];
