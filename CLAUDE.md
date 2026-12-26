# Laboratorio ESP32

Referencia personal de electrónica que crece con el tiempo: un curso web (`docs/`) y los programas de PlatformIO para un ESP32 (`sketches/`, `src/`). El dueño es principiante y lo amplía cuando compra piezas o aprende algo nuevo, casi siempre contigo. Ver README.md para la estructura y los comandos.

## Cómo escribir

- Todo en **español**: textos de la web, comentarios del código y mensajes de commit.
- **Excepción: los nombres del código van en inglés** (variables, funciones, clases, constantes: `isOpen`, `openLock()`, `rowPins`); los comentarios que los explican, en español. Los nombres de archivo y de entorno de `sketches/` siguen en español (`servo_con_joystick`).
- Tono de las lecciones: paciente, para alguien que empieza de cero. Comparaciones sencillas (la electricidad como agua), frases cortas, sin jerga sin explicar.
- No te inventes datos del hardware. Las conexiones que no salen del código (resistencias, alimentación) se marcan con `v:true` en `proyectos.js` (salen como "verifica" y con línea discontinua). Si una ficha de pieza tiene algo sin comprobar, dilo al terminar.

## La web (`docs/`)

- HTML, CSS y JS sin dependencias ni paso de compilación. Tiene que funcionar **abriendo `index.html` con doble clic** (`file://`): nada de `fetch`, módulos ES ni servidores. Los datos van en `.js` que asignan a `window.*`.
- Colores con las variables de `:root` (`--bg --ink --mut --pan --line --pcb --cu --cu2`) y `light-dark()`: todo tiene que verse bien en claro y en oscuro.
- Navegación: una SPA por `#hash`. `app.js` → `route()` decide qué vista se ve y `routed()` actualiza la pestaña. Los enlaces del contenido abren pestaña nueva; los de la barra lateral cambian la actual.
- El script grande de `index.html` guarda sus datos en un bloque `{ }` y se los pasa a `app.js` con `window.labReady({esc, codeBlock, goTo, L, MODS, KIT, …})`.

### Añadir contenido (un archivo por tipo)

| Qué | Dónde | Notas |
|---|---|---|
| Pieza o componente | `docs/piezas.js` | Un bloque basta (`id`, `n`, `d`); `kit:false` si no venía en el kit. Los campos están documentados arriba del archivo. Dibujo opcional en `docs/kit-art.js` con la misma `id`; si no, sale uno genérico. `from` reutiliza montaje y código de una lección, no los copies. Lo propio de la pieza (cómo funciona, `conn` cómo se conecta, `warn` avisos, `sch` esquema) va en su ficha, no en la lección; las explicaciones largas con dibujos, en `docs/piezas-fondo.js` con la misma `id`. La lección enlaza a las piezas que la nombran en `l`. |
| Programa | `sketches/<NN-parte>/<nombre>.cpp` + bloque `[env:<nombre>]` en `platformio.ini` + ficha en `docs/proyectos.js` con `id:'<nombre>'` | El nombre del archivo es a la vez el entorno, la clave del código y la página `#pr-<nombre>`: no puede repetirse. Nombre descriptivo en español, `<qué>_<con qué>` (`servo_con_joystick`). Empieza el `.cpp` con la cabecera `/* Título · descripción · Subirlo: pio run -e … */` (mira uno existente; la web no la copia). Después: `node docs/tools/embed-sketches.mjs`. |
| Idea de código | `docs/chuleta.js` | Ficha con `id:'ch-…'`. Los proyectos la enlazan desde `con:[['Texto','ch-…']]`. |
| Lección | array `L` en `docs/index.html` | Campos: `n m t idea real parts steps wire code notes ex quiz` (mira una existente). Si cambia el número de lecciones, actualiza también "0 de 29 hechas" y la meta `claude:search` de `index.html`. |
| Referencia nueva | `<section><details class="refd" id="…">` en `index.html` | Se añade sola al buscador y a las vistas; ponla en un grupo de `buildSidebar()` y dale icono en `ICO` (`app.js`). |

## Comprobar antes de dar algo por hecho

```sh
node docs/tools/embed-sketches.mjs --check       # el código de la web coincide con sketches/ y src/
~/.platformio/penv/bin/pio run -e <nombre>        # compila un programa (pio no está en el PATH)
node --check docs/app.js                          # y los demás .js que toques
```

- Para cambios visuales, abre la página con Playwright (está instalado de forma global: importa `$(npm root -g)/playwright/index.mjs`) en claro y en oscuro, mira la consola y saca capturas. Pon los scripts de prueba en el scratchpad, no en el repo.
- La CI (`.github/workflows/build.yml`) compila todos los entornos y ejecuta el `--check`.

## Trampas conocidas

- `index.html` tiene reglas globales para `details` y `summary` (borde y `padding:4px 0`) que se cuelan en los componentes nuevos: anúlalas con un selector más específico en `sidebar.css`.
- `localStorage`: `esp32lab-v2` (lecciones hechas), `esp32lab-pins` y `lab-tabs` (pestañas). Si cambias el formato de algo guardado, aguanta los datos viejos.
- Hardware que se repite en las fichas: el ESP32 trabaja a 3,3 V; GPIO 34–39 son solo entrada y sin pull-up; ADC2 no lee con Wi-Fi; los motores nunca van directos a un pin y su fuente comparte GND.
