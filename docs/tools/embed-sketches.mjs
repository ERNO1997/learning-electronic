// Copia el código de sketches/<parte>/*.cpp y src/main.cpp a docs/sketches.generated.js
// para que la web lo muestre sin servidor (funciona abriendo index.html con doble clic).
// El comentario /* ... */ del principio no se copia: la web ya muestra esa descripción en la ficha.
// La clave de cada programa es el nombre del archivo sin .cpp (el mismo que su entorno en platformio.ini).
// Uso, desde la raíz del repo:  node docs/tools/embed-sketches.mjs
//        para comprobar sin escribir (CI):  node docs/tools/embed-sketches.mjs --check
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, basename, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(e =>
  e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith('.cpp') ? [join(dir, e.name)] : []);

const read = f => readFileSync(f, 'utf8').replace(/^\/\*[\s\S]*?\*\/\s*/, '');

const out = {};
for (const f of walk(join(root, 'sketches')).sort()) {
  const k = basename(f, '.cpp');
  if (out[k]) throw new Error(`Dos sketches se llaman igual: ${k} (${relative(root, f)})`);
  out[k] = read(f);
}
out.main = read(join(root, 'src', 'main.cpp'));

const js = '// Generado por docs/tools/embed-sketches.mjs. No lo edites a mano.\n' +
  'window.SKETCHES = ' + JSON.stringify(out, null, 1) + ';\n';
const target = join(root, 'docs', 'sketches.generated.js');

if (process.argv.includes('--check')) {
  if (!existsSync(target) || readFileSync(target, 'utf8') !== js) {
    console.error('docs/sketches.generated.js no está al día: ejecuta  node docs/tools/embed-sketches.mjs');
    process.exit(1);
  }
  console.log('sketches.generated.js está al día');
} else {
  writeFileSync(target, js);
  console.log('sketches.generated.js:', Object.keys(out).length, 'archivos ->', Object.keys(out).join(', '));
}
