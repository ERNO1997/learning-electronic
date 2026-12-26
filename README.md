# Laboratorio ESP32

Aprender electrónica desde cero con un kit de inicio ESP32: un curso en una página web y los programas que he ido montando con él.

- **`docs/`**: el curso. 29 lecciones (de qué es la tensión hasta Wi-Fi), chuletas de código y de pines, una ficha por cada pieza del kit y la sección *Mis proyectos*, con las conexiones y el código de cada programa.
- **`sketches/`**: los programas, ordenados por la parte del curso en la que se practican.
- **`src/main.cpp`**: el programa en el que estoy trabajando ahora.

## Ver el curso

Abre `docs/index.html` en el navegador: funciona sin servidor ni instalación.

Para publicarlo con GitHub Pages: *Settings → Pages → Deploy from a branch*, rama `main`, carpeta `/docs`.

## Programar la placa

Hace falta [PlatformIO](https://platformio.org/) (la extensión de VS Code o la línea de comandos). Cada programa tiene su propio entorno en `platformio.ini`, así que no hay que copiar nada:

```sh
pio run -t upload -t monitor                        # src/main.cpp (el entorno por defecto)
pio run -e leds_ida_y_vuelta -t upload -t monitor   # un programa de sketches/
```

En VS Code puedes elegir el entorno en la barra de estado de PlatformIO.

## Programas

| Programa | Entorno (`-e`) | Lecciones |
|---|---|---|
| **2 · Tu primer código** | | |
| [LEDs de ida y vuelta](sketches/02-primer-codigo/leds_ida_y_vuelta.cpp) | `leds_ida_y_vuelta` | 10 |
| [LED con clic y doble clic](sketches/02-primer-codigo/led_clic_y_doble_clic.cpp) | `led_clic_y_doble_clic` | 11, 10 |
| [Juego de reflejos](sketches/02-primer-codigo/juego_de_reflejos.cpp) | `juego_de_reflejos` | 11 |
| [Ciclo de colores RGB](sketches/02-primer-codigo/ciclo_de_colores_rgb.cpp) | `ciclo_de_colores_rgb` | 12, 11 |
| **3 · Sensores** | | |
| [Melodía con el zumbador](sketches/03-sensores/melodia_con_zumbador.cpp) | `melodia_con_zumbador` | 14 |
| **4 · Pantallas y buses** | | |
| [Contador en el display de 4 dígitos](sketches/04-pantallas-y-buses/contador_display_4_digitos.cpp) | `contador_display_4_digitos` | 18, 13 |
| [Punto en la OLED con el joystick](sketches/04-pantallas-y-buses/punto_oled_con_joystick.cpp) | `punto_oled_con_joystick` | 19, 25 |
| [Juego de pelota y pala](sketches/04-pantallas-y-buses/juego_pelota_y_pala.cpp) | `juego_pelota_y_pala` | 19, 13 |
| [Nivel de burbuja](sketches/04-pantallas-y-buses/nivel_de_burbuja.cpp) | `nivel_de_burbuja` | 20, 19 |
| **5 · Mover cosas** | | |
| [Ventilador de 3 velocidades](sketches/05-mover-cosas/ventilador_3_velocidades.cpp) | `ventilador_3_velocidades` | 22, 11 |
| [Servo con el joystick](sketches/05-mover-cosas/servo_con_joystick.cpp) | `servo_con_joystick` | 23, 25 |
| **6 · Entradas y radio** | | |
| [Brillo del LED con el joystick](sketches/06-entradas/brillo_led_con_joystick.cpp) | `brillo_led_con_joystick` | 25, 12 |
| [Cerradura con teclado](sketches/06-entradas/cerradura_con_teclado.cpp) | `cerradura_con_teclado` | 25, 18, 14, 23 |

Las conexiones de cada uno están en la web, en *Mis proyectos*.

## Ampliarlo

La idea es que crezca con cada pieza nueva y cada cosa que aprenda. Cada tipo de contenido vive en un solo archivo:

**Una pieza nueva** (comprada aparte o de otro kit): añade un bloque a `docs/piezas.js`. Con `id`, `n` (nombre) y `d` (qué es) ya aparece en *Tu kit* con su página; el resto de campos (cómo funciona, patas, cómo se conecta, avisos, código) son opcionales y están explicados arriba del archivo. Si quieres que tenga dibujo propio, añádelo en `docs/kit-art.js` con la misma `id`.

```js
{id:'bme280', kit:false, n:'Sensor BME280', d:'Temperatura, humedad y presión por I2C'},
```

**Un programa nuevo:**

1. Crea `sketches/<parte>/<nombre>.cpp`. El nombre no se puede repetir: es también el de su entorno y el de su página.
2. Copia un bloque `[env:...]` en `platformio.ini` con su ruta.
3. Añade su ficha en `docs/proyectos.js` (piezas, conexiones e ideas que practica).
4. Copia el código a la web: `node docs/tools/embed-sketches.mjs`.

**Una idea de código** para la chuleta: un bloque en `docs/chuleta.js`, y enlázala desde los proyectos que la usan.

`CLAUDE.md` recoge estas mismas reglas (y cómo comprobar que nada se rompe) para ampliarlo con Claude Code.

## Estructura

```
docs/               el curso (HTML, CSS y JS sin dependencias)
  index.html        lecciones y referencia
  app.js            barra lateral, pestañas, buscador, proyectos y piezas
  proyectos.js      datos de cada programa
  piezas.js         fichas de las piezas del kit
  piezas-fondo.js   "Por dentro": las explicaciones largas de cada pieza, con dibujos
  chuleta.js        chuleta de código
  kit-art.js        dibujos de las piezas
  tools/            embed-sketches.mjs: copia el código de los programas a la web
sketches/           un .cpp por programa, por parte del curso
src/main.cpp        el programa actual
lib/GY6500/         librería mínima para el acelerómetro GY-6500
platformio.ini      un entorno por programa
CLAUDE.md           instrucciones para ampliarlo con Claude Code
```

Cada push compila todos los programas y comprueba que el código de la web está al día ([`.github/workflows/build.yml`](.github/workflows/build.yml)).
