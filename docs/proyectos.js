/* Tus proyectos: uno por archivo de sketches/<parte>/ (y src/main.cpp).
   El id es el nombre del archivo sin .cpp, y también el de su entorno en platformio.ini.
   Para añadir uno nuevo: copia un bloque, cambia los datos y ejecuta
   node docs/tools/embed-sketches.mjs para que aparezca su código.

   Cada cable (w) es: {e: pin del ESP32, c: id de la pieza, p: pata de la pieza,
   k: tipo, r: resistencia en medio (opcional), n: nota (opcional), v: true si es supuesto}
   Tipos (k): d digital · p PWM · a analógico · i I2C · s 74HC595 · v3 3V3 · v5 5 V · g GND
   v:true = la conexión no sale del código (resistencias, alimentación): compruébala. */
window.PROYECTOS = [
{id:'leds_ida_y_vuelta', t:'LEDs de ida y vuelta', f:'sketches/02-primer-codigo/leds_ida_y_vuelta.cpp', lv:[10],
 d:'Cinco LEDs en fila. Se enciende uno cada vez, de un extremo al otro y vuelta, cada 500 ms.',
 con:[['Arrays de pines','ch-arrays'],['delay()','ch-delay']],
 comps:[{id:'leds',n:'5 LEDs',l:10}],
 w:[{e:'D18',c:'leds',p:'LED 1',k:'d',r:'220 Ω',v:1},{e:'D19',c:'leds',p:'LED 2',k:'d',r:'220 Ω',v:1},{e:'D21',c:'leds',p:'LED 3',k:'d',r:'220 Ω',v:1},
    {e:'D22',c:'leds',p:'LED 4',k:'d',r:'220 Ω',v:1},{e:'D23',c:'leds',p:'LED 5',k:'d',r:'220 Ω',v:1},{e:'GND',c:'leds',p:'patas cortas',k:'g'}]},

{id:'led_clic_y_doble_clic', t:'LED con clic y doble clic', f:'sketches/02-primer-codigo/led_clic_y_doble_clic.cpp', lv:[11,10],
 d:'Un clic enciende o apaga el LED. Un doble clic (dos pulsaciones en menos de 400 ms) lo pone a parpadear cada 300 ms.',
 con:[['INPUT_PULLUP','ch-pullup'],['Detección de flanco','ch-flanco'],['millis() sin bloquear','ch-millis'],['Máquina de estados (OFF, ON, BLINK)','ch-estados']],
 comps:[{id:'btn',n:'Pulsador',l:11},{id:'led',n:'LED',l:10}],
 w:[{e:'D18',c:'btn',p:'pata 1',k:'d',n:'INPUT_PULLUP'},{e:'GND',c:'btn',p:'pata 2 (diagonal)',k:'g'},{e:'D23',c:'led',p:'pata larga',k:'d',r:'220 Ω',v:1},{e:'GND',c:'led',p:'pata corta',k:'g'}]},

{id:'juego_de_reflejos', t:'Juego de reflejos', f:'sketches/02-primer-codigo/juego_de_reflejos.cpp', lv:[11],
 d:'El LED se enciende tras una espera aleatoria de 2 a 5 s. Pulsa lo antes posible: el monitor serie muestra tu tiempo en ms, o "Trampa" si pulsas antes.',
 con:[['random()','ch-random'],['INPUT_PULLUP','ch-pullup'],['Monitor serie','ch-serial']],
 comps:[{id:'btn',n:'Pulsador',l:11},{id:'led',n:'LED',l:10}],
 w:[{e:'D18',c:'btn',p:'pata 1',k:'d',n:'INPUT_PULLUP'},{e:'GND',c:'btn',p:'pata 2 (diagonal)',k:'g'},{e:'D23',c:'led',p:'pata larga',k:'d',r:'220 Ω',v:1},{e:'GND',c:'led',p:'pata corta',k:'g'}]},

{id:'ciclo_de_colores_rgb', t:'Ciclo de colores RGB', f:'sketches/02-primer-codigo/ciclo_de_colores_rgb.cpp', lv:[12,11],
 d:'El botón activa o para el cambio automático de color cada 2 s: rojo, verde, azul, amarillo y blanco. El LED RGB es de cátodo común (255 = encendido).',
 con:[['PWM con analogWrite','ch-pwm'],['Mezcla de colores RGB','ch-rgb'],['millis() sin bloquear','ch-millis']],
 comps:[{id:'btn',n:'Pulsador',l:11},{id:'rgb',n:'LED RGB (cátodo común)',l:12}],
 w:[{e:'D22',c:'btn',p:'pata 1',k:'d',n:'INPUT_PULLUP'},{e:'GND',c:'btn',p:'pata 2 (diagonal)',k:'g'},
    {e:'D27',c:'rgb',p:'R',k:'p',r:'220 Ω',v:1},{e:'D26',c:'rgb',p:'G',k:'p',r:'220 Ω',v:1},{e:'D25',c:'rgb',p:'B',k:'p',r:'220 Ω',v:1},{e:'GND',c:'rgb',p:'común (pata larga)',k:'g'}],
 notas:['En el código hay <code>LED = 23</code> declarado, pero no se usa.','D25, D26 y D27 son ADC2: no importa aquí, porque solo se usan como salidas PWM.']},

{id:'brillo_led_con_joystick', t:'Brillo del LED con el joystick', f:'sketches/06-entradas/brillo_led_con_joystick.cpp', lv:[25,12],
 d:'Un clic en la palanca enciende o apaga el LED. Empujar el eje Y sube o baja el brillo de 0 a 100 %, con corrección gamma 2.2 para que el cambio se vea uniforme. Zona muerta de 600 alrededor del centro.',
 con:[['analogRead (ADC de 12 bits)','ch-analogread'],['Zona muerta','ch-zona'],['PWM','ch-pwm'],['Corrección gamma','ch-gamma']],
 comps:[{id:'joy',n:'Joystick',l:25},{id:'led',n:'LED',l:10}],
 w:[{e:'3V3',c:'joy',p:'+5V',k:'v3',n:'a 3V3, no a 5 V'},{e:'GND',c:'joy',p:'GND',k:'g'},{e:'D34',c:'joy',p:'VRx',k:'a'},{e:'D35',c:'joy',p:'VRy',k:'a'},{e:'D32',c:'joy',p:'SW',k:'d',n:'INPUT_PULLUP'},
    {e:'D23',c:'led',p:'pata larga',k:'p',r:'220 Ω',v:1},{e:'GND',c:'led',p:'pata corta',k:'g'}]},

{id:'servo_con_joystick', t:'Servo con el joystick', f:'sketches/05-mover-cosas/servo_con_joystick.cpp', lv:[23,25],
 d:'El eje X del joystick mueve el servo de 180° a 0°. Con zona muerta de 600, en reposo se queda en el centro.',
 con:[['ESP32Servo y attach(pin, 500, 2400)','ch-servo'],['map()','ch-map'],['Zona muerta','ch-zona']],
 comps:[{id:'joy',n:'Joystick',l:25},{id:'servo',n:'Servo SG90',l:23}],
 w:[{e:'3V3',c:'joy',p:'+5V',k:'v3',n:'a 3V3, no a 5 V'},{e:'GND',c:'joy',p:'GND',k:'g'},{e:'D34',c:'joy',p:'VRx',k:'a'},{e:'D35',c:'joy',p:'VRy',k:'a',n:'declarado, sin usar'},{e:'D32',c:'joy',p:'SW',k:'d',n:'declarado, sin usar'},
    {e:'D23',c:'servo',p:'naranja (señal)',k:'p'},{e:'VIN / 5 V',c:'servo',p:'rojo',k:'v5',v:1,n:'mejor desde el módulo de alimentación'},{e:'GND',c:'servo',p:'marrón',k:'g'}],
 notas:['En la lección 23 el servo va en D13; aquí está en D23. Los dos sirven.','Si la placa se reinicia al mover el servo, aliméntalo desde el módulo de alimentación con GND común.']},

{id:'punto_oled_con_joystick', t:'Punto en la OLED con el joystick', f:'sketches/04-pantallas-y-buses/punto_oled_con_joystick.cpp', lv:[19,25],
 d:'El joystick mueve un punto por la pantalla OLED de 128 × 64. Zona muerta de 300.',
 con:[['I2C (SDA 21, SCL 22)','ch-i2c'],['Dibujar en la OLED','ch-oled'],['Zona muerta','ch-zona'],['constrain()','ch-constrain']],
 comps:[{id:'oled',n:'OLED SSD1306 (0x3C)',l:19},{id:'joy',n:'Joystick',l:25}],
 w:[{e:'3V3',c:'oled',p:'VCC',k:'v3'},{e:'GND',c:'oled',p:'GND',k:'g'},{e:'D21',c:'oled',p:'SDA',k:'i'},{e:'D22',c:'oled',p:'SCL',k:'i'},
    {e:'3V3',c:'joy',p:'+5V',k:'v3',n:'a 3V3, no a 5 V'},{e:'GND',c:'joy',p:'GND',k:'g'},{e:'D34',c:'joy',p:'VRx',k:'a'},{e:'D35',c:'joy',p:'VRy',k:'a'},{e:'D32',c:'joy',p:'SW',k:'d',n:'INPUT_PULLUP'}]},

{id:'juego_pelota_y_pala', t:'Juego de pelota y pala', f:'sketches/04-pantallas-y-buses/juego_pelota_y_pala.cpp', lv:[19,13],
 d:'Una pelota rebota por la OLED. El potenciómetro mueve la barra. Lleva la puntuación y muestra GAME OVER si la pelota se escapa.',
 con:[['analogRead','ch-analogread'],['Dibujar y animar en la OLED','ch-oled'],['Rebotes: invertir la velocidad','ch-rebote']],
 comps:[{id:'oled',n:'OLED SSD1306 (0x3C)',l:19},{id:'pot',n:'Potenciómetro 10 kΩ',l:13}],
 w:[{e:'3V3',c:'oled',p:'VCC',k:'v3'},{e:'GND',c:'oled',p:'GND',k:'g'},{e:'D21',c:'oled',p:'SDA',k:'i'},{e:'D22',c:'oled',p:'SCL',k:'i'},
    {e:'3V3',c:'pot',p:'extremo',k:'v3'},{e:'D34',c:'pot',p:'central',k:'a'},{e:'GND',c:'pot',p:'otro extremo',k:'g'}]},

{id:'nivel_de_burbuja', t:'Nivel de burbuja', f:'sketches/04-pantallas-y-buses/nivel_de_burbuja.cpp', lv:[20,19],
 d:'Un nivel de albañil en la OLED. Al arrancar calibra el GY-6500 con 200 lecturas; luego calcula la inclinación con atan2, la suaviza con un filtro (0,9 · anterior + 0,1 · nueva) y dibuja la burbuja.',
 con:[['I2C con dos dispositivos','ch-i2c'],['Registros del GY-6500','ch-registros'],['atan2: de aceleración a ángulo','ch-atan2'],['Filtro paso bajo (media exponencial)','ch-filtro'],['Calibración (offset)','ch-offset']],
 comps:[{id:'oled',n:'OLED SSD1306 (0x3C)',l:19},{id:'imu',n:'GY-6500 (0x68)',l:20}],
 w:[{e:'3V3',c:'oled',p:'VCC',k:'v3'},{e:'GND',c:'oled',p:'GND',k:'g'},{e:'D21',c:'oled',p:'SDA',k:'i'},{e:'D22',c:'oled',p:'SCL',k:'i'},
    {e:'3V3',c:'imu',p:'VCC',k:'v3'},{e:'GND',c:'imu',p:'GND',k:'g'},{e:'D21',c:'imu',p:'SDA',k:'i',n:'compartido'},{e:'D22',c:'imu',p:'SCL',k:'i',n:'compartido'},{e:'GND',c:'imu',p:'AD0',k:'g',v:1,n:'dirección 0x68'}],
 notas:['Usa la librería propia <code>lib/GY6500/GY6500.h</code>: despierta el sensor (registro 0x6B = 0), comprueba WHO_AM_I (0x75 = 0x70) y lee los 14 bytes desde 0x3B. Escalas: 16384 = 1 g y 131 = 1 °/s.']},

{id:'melodia_con_zumbador', t:'Melodía con el zumbador', f:'sketches/03-sensores/melodia_con_zumbador.cpp', lv:[14],
 d:'Toca las 12 primeras notas de "Cumpleaños feliz" una vez, al arrancar, con tone().',
 con:[['tone() y frecuencias','ch-tone'],['Arrays paralelos (nota y duración)','ch-arrays']],
 comps:[{id:'buz',n:'Zumbador pasivo',l:14}],
 w:[{e:'D19',c:'buz',p:'+',k:'p',r:'100 Ω',v:1},{e:'GND',c:'buz',p:'−',k:'g'}],
 notas:['Pulsa EN en la placa para volver a oírla.']},

{id:'contador_display_4_digitos', t:'Contador en el display de 4 dígitos', f:'sketches/04-pantallas-y-buses/contador_display_4_digitos.cpp', lv:[18,13],
 d:'Cuenta de 0 a 9999 en el display de 4 dígitos con multiplexado. El potenciómetro elige la velocidad de cuenta, de 10 a 1000 ms.',
 con:[['74HC595 y shiftOut','ch-595'],['Multiplexado','ch-mux'],['millis() sin bloquear','ch-millis'],['map()','ch-map']],
 comps:[{id:'sr',n:'74HC595',l:18},{id:'disp',n:'Display 4 dígitos (cátodo común)',l:18},{id:'pot',n:'Potenciómetro',l:13}],
 w:[{e:'D23',c:'sr',p:'DS (14)',k:'s'},{e:'D18',c:'sr',p:'STCP / latch (12)',k:'s'},{e:'D19',c:'sr',p:'SHCP / reloj (11)',k:'s'},{e:'3V3',c:'sr',p:'VCC (16), MR (10)',k:'v3'},{e:'GND',c:'sr',p:'GND (8), OE (13)',k:'g'},
    {e:'D25',c:'disp',p:'D1',k:'d'},{e:'D26',c:'disp',p:'D2',k:'d'},{e:'D27',c:'disp',p:'D3',k:'d'},{e:'D32',c:'disp',p:'D4',k:'d'},
    {e:'3V3',c:'pot',p:'extremo',k:'v3'},{e:'D13',c:'pot',p:'central',k:'a',n:'ADC2: falla con Wi-Fi'},{e:'GND',c:'pot',p:'otro extremo',k:'g'}],
 extra:'Q0…Q7 del 595 → segmentos a…dp del display, cada uno con su resistencia de 1 kΩ (así la pata común de cada dígito no pasa de unos 10 mA).',
 notas:['<code>ANODO_COMUN = false</code>: si los números salen "en negativo", ponlo a true.','D13 es ADC2. Si algún día añades Wi-Fi, mueve el potenciómetro a D33 o D34–D39.']},

{id:'ventilador_3_velocidades', t:'Ventilador de 3 velocidades', f:'sketches/05-mover-cosas/ventilador_3_velocidades.cpp', lv:[22,11],
 d:'Cada pulsación pasa a la siguiente velocidad: parado, lento (180), medio (218) y rápido (255). Tres LEDs indican la velocidad.',
 con:[['Puente H (L293D)','ch-puenteh'],['PWM en EN para la velocidad','ch-puenteh'],['GND común con la fuente externa','ch-gnd'],['Pulsador con flanco','ch-flanco']],
 comps:[{id:'drv',n:'L293D',l:22},{id:'mot',n:'Motor DC',l:22},{id:'btn',n:'Pulsador',l:11},{id:'leds',n:'3 LEDs indicadores',l:10}],
 w:[{e:'D25',c:'drv',p:'EN1 (1)',k:'p'},{e:'D26',c:'drv',p:'IN1 (2)',k:'d'},{e:'D27',c:'drv',p:'IN2 (7)',k:'d'},{e:'5 V módulo',c:'drv',p:'VCC1 (16), VCC2 (8)',k:'v5',v:1,n:'no del ESP32'},{e:'GND',c:'drv',p:'4, 5, 12, 13',k:'g',n:'GND común'},
    {e:'L293D OUT1 (3)',c:'mot',p:'cable 1',k:'v5'},{e:'L293D OUT2 (6)',c:'mot',p:'cable 2',k:'v5'},
    {e:'D4',c:'btn',p:'pata 1',k:'d',n:'INPUT_PULLUP'},{e:'GND',c:'btn',p:'pata 2',k:'g'},
    {e:'D21',c:'leds',p:'LED 1 (lento)',k:'d',r:'220 Ω',v:1},{e:'D19',c:'leds',p:'LED 2 (medio)',k:'d',r:'220 Ω',v:1},{e:'D18',c:'leds',p:'LED 3 (rápido)',k:'d',r:'220 Ω',v:1},{e:'GND',c:'leds',p:'patas cortas',k:'g'}],
 notas:['El 5 V del módulo de alimentación y el VIN del ESP32 nunca se unen: solo el GND.','El modelo L293D se deduce de los pines EN/IN1/IN2: si usas un L298N, las patas tienen otro número pero el código es el mismo.']},

{id:'cerradura_con_teclado', t:'Cerradura con teclado', f:'sketches/06-entradas/cerradura_con_teclado.cpp', lv:[25,18,14,23],
 d:'Escribe la clave de 4 cifras (1234) y los números salen en el display. Si es correcta, se enciende el LED verde, pita una vez y el servo abre el pestillo. Si no, el display y el LED rojo parpadean 3 veces con el zumbador. Con # se vuelve a cerrar.',
 con:[['Teclado matricial y barrido','ch-keypad'],['Subclase de Keypad sin pull-up interno','ch-keypad'],['74HC595 y multiplexado','ch-595'],['Servo','ch-servo']],
 comps:[{id:'kp',n:'Teclado 4×4',l:25},{id:'sr',n:'74HC595 + display 4 dígitos',l:18},{id:'leds',n:'LEDs rojo y verde',l:10},{id:'buz',n:'Zumbador activo',l:14},{id:'servo',n:'Servo SG90',l:23}],
 w:[{e:'D35',c:'kp',p:'fila 1',k:'d',n:'10 kΩ a 3V3'},{e:'D34',c:'kp',p:'fila 2',k:'d',n:'10 kΩ a 3V3'},{e:'VP (D36)',c:'kp',p:'fila 3',k:'d',n:'10 kΩ a 3V3'},{e:'VN (D39)',c:'kp',p:'fila 4',k:'d',n:'10 kΩ a 3V3'},
    {e:'D4',c:'kp',p:'col. 1',k:'d'},{e:'RX2 (D16)',c:'kp',p:'col. 2',k:'d'},{e:'TX2 (D17)',c:'kp',p:'col. 3',k:'d'},{e:'D27',c:'kp',p:'col. 4',k:'d'},
    {e:'D23',c:'sr',p:'DS (14)',k:'s'},{e:'D18',c:'sr',p:'STCP (12)',k:'s'},{e:'D19',c:'sr',p:'SHCP (11)',k:'s'},
    {e:'D32',c:'sr',p:'D1 display',k:'d'},{e:'D33',c:'sr',p:'D2 display',k:'d'},{e:'D25',c:'sr',p:'D3 display',k:'d'},{e:'D26',c:'sr',p:'D4 display',k:'d'},
    {e:'D22',c:'leds',p:'rojo',k:'d',r:'220 Ω',v:1},{e:'D21',c:'leds',p:'verde',k:'d',r:'220 Ω',v:1},
    {e:'D14',c:'buz',p:'+',k:'d'},
    {e:'D13',c:'servo',p:'naranja (señal)',k:'p'},{e:'5 V',c:'servo',p:'rojo',k:'v5',v:1}],
 notas:['Las filas están en D34, D35, D36 y D39, que <b>no tienen pull-up interno</b>. Por eso llevan resistencias de 10 kΩ externas a 3V3, y la clase <code>KeypadNoPullup</code> evita pedir un pull-up que no existe.','El servo va de 160° (cerrada) a 20° (abierta), <b>nunca a 0 ni a 180</b>. Muchos SG90 llegan antes a su tope: si se lo pides, se quedan empujando, tiemblan adelante y atrás y acaban rompiendo los engranajes o el motor. Si el tuyo zumba quieto en alguna de las dos posiciones, acerca un poco más los números al centro (90).','Solo cuentan las cifras. Mientras está abierta, el teclado solo escucha <b>#</b> para cerrar.','La variable se llama <code>isOpen</code> y no <code>open</code>: <code>open</code> ya es una función del sistema (abrir archivos) y el programa no compila.','Los dígitos se muestran con un único barrido de 12 ms: se ven un instante y se apagan.']}
];
