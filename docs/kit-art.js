/* Dibujos de las piezas del kit (tarjetas de "Tu kit").
   No son realistas: son piezas simplificadas, con el mismo estilo que los diagramas.
   window.kitArt(id, nombre) devuelve el <svg> de la pieza (id de piezas.js).
   Para una pieza nueva: añade ['id', () => dibujo] a la lista A. Si no tiene dibujo, sale uno genérico con su nombre.
   Contorno y textos usan --aln, que cambia con el modo claro/oscuro. */
(function(){
const O = 'var(--aln)';
const MET = '#9ba5a1', SIL = '#c9ced3', BLK = '#1f2226', BLUE = '#2f6fd6', GRN = '#2f8f5b', CU = '#d08a3a';
const R = (x, y, w, h, f, rx = 0, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${ex}/>`;
const C = (x, y, r, f, ex = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${ex}/>`;
const P = (d, f = 'none', ex = '') => `<path d="${d}" fill="${f}" ${ex}/>`;
const T = (x, y, t, s = 9, f = '#fff', w = 700) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" fill="${f}" stroke="none" text-anchor="middle" font-family="Archivo,system-ui,sans-serif">${t}</text>`;
const leg = (x1, y1, x2, y2, w = 2.4, c = MET) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const wire = (d, c, w = 3) => P(d, 'none', `stroke="${c}" stroke-width="${w}" stroke-linecap="round"`);
const nos = 'stroke="none"';
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const pins = (x, y, n, dx = 8, f = '#d9b44a') => rep(n, i => R(x + i * dx - 1.8, y - 1.8, 3.6, 3.6, f, .6, nos));
const arrowHead = (x, y, a, c) => { const h = 6, f = v => v.toFixed(1);
  return P(`M${x} ${y}L${f(x - h * Math.cos(a - .5))} ${f(y - h * Math.sin(a - .5))}L${f(x - h * Math.cos(a + .5))} ${f(y - h * Math.sin(a + .5))}Z`, c, nos); };
const arrow = (x1, y1, x2, y2, c = CU) => leg(x1, y1, x2, y2, 2, c) + arrowHead(x2, y2, Math.atan2(y2 - y1, x2 - x1), c);

/* LED: cúpula en (x, y), pata larga (+) a la izquierda */
const led = (x, y, col, h = 30, w = 8) =>
  leg(x - 4, y + h + 3, x - 4, y + h + 40) + leg(x + 4, y + h + 3, x + 4, y + h + 32) +
  P(`M${x - w} ${y + h}V${y + w}A${w} ${w} 0 0 1 ${x + w} ${y + w}V${y + h}Z`, col) +
  R(x - w - 1.5, y + h, 2 * w + 3, 3, col, 1) +
  P(`M${x - w + 3} ${y + w + 6}V${y + w}A${w - 3} ${w - 3} 0 0 1 ${x - 1} ${y + 3.5}`, 'none', 'stroke="#fff" stroke-width="1.6" opacity=".7"');
/* Resistencia horizontal con sus bandas de colores */
const res = (cy, bands) => leg(16, cy, 144, cy) +
  P(`M52 ${cy - 7}h8q4 2 8 2h24q4 0 8 -2h8a6 6 0 0 1 6 6v2a6 6 0 0 1 -6 6h-8q-4 -2 -8 -2h-24q-4 0 -8 2h-8a6 6 0 0 1 -6 -6v-2a6 6 0 0 1 6 -6Z`, '#e8cf9f') +
  bands.map((b, i) => R([58, 70, 80, 98][i], cy - (i == 0 || i == 3 ? 7 : 5), 5, i == 0 || i == 3 ? 14 : 10, b, 0, nos)).join('');
/* Chip DIP con n patas por lado */
const dip = (x, y, w, n, label) =>
  rep(n, i => { const px = x + (i + .5) * w / n; return R(px - 2, y - 8, 4, 8, SIL, .5) + R(px - 2, y + 36, 4, 8, SIL, .5); }) +
  R(x, y, w, 36, '#23272b', 3) + P(`M${x} ${y + 12}A6 6 0 0 1 ${x} ${y + 24}`, '#121416') +
  C(x + 7, y + 29, 2, '#4a4f55', nos) + T(x + w / 2, y + 22, label, 10, '#d7dadd');
/* Display de 7 segmentos: un "8." de ancho s */
const seg8 = (x, y, s, c = '#ff3b3b') => {
  const t = s / 5, h = 2 * s, v = h / 2 - 1.5 * t;
  return [[x + t, y, s - 2 * t, t], [x + t, y + h / 2 - t / 2, s - 2 * t, t], [x + t, y + h - t, s - 2 * t, t],
    [x, y + t, t, v], [x + s - t, y + t, t, v], [x, y + h / 2 + t / 2, t, v], [x + s - t, y + h / 2 + t / 2, t, v]]
    .map(r => R(...r, c, t / 2, nos)).join('') + C(x + s + t * 1.3, y + h - t / 2, t / 2, c, nos);
};
const btn = (cx, cy, cap) => leg(cx - 26, cy - 14, cx - 20, cy - 14) + leg(cx + 20, cy - 14, cx + 26, cy - 14) +
  leg(cx - 26, cy + 14, cx - 20, cy + 14) + leg(cx + 20, cy + 14, cx + 26, cy + 14) +
  R(cx - 20, cy - 20, 40, 40, '#2b2f33', 3) + C(cx - 15, cy - 15, 1.6, '#555', nos) + C(cx + 15, cy - 15, 1.6, '#555', nos) +
  C(cx - 15, cy + 15, 1.6, '#555', nos) + C(cx + 15, cy + 15, 1.6, '#555', nos) + C(cx, cy, 12, cap) + C(cx, cy, 8, 'none', 'opacity=".35"');
const to92 = cx => leg(cx - 9, 54, cx - 9, 88) + leg(cx, 54, cx, 88) + leg(cx + 9, 54, cx + 9, 88) +
  P(`M${cx - 16} 56V32A16 16 0 0 1 ${cx + 16} 32V56Z`, BLK) + T(cx, 47, '2222', 7.5, '#a7adb3') +
  T(cx - 9, 98, 'E', 8, O) + T(cx, 98, 'B', 8, O) + T(cx + 9, 98, 'C', 8, O);
const holes = (y, x0 = 16, n = 22, dx = 6) => rep(n, i => R(x0 + i * dx - 1.4, y - 1.4, 2.8, 2.8, '#6a6d6b', .5, nos));

const A = [
 ['esp32', () =>
   R(6, 42, 14, 16, '#aeb4b9', 4) + R(14, 22, 132, 56, BLK, 4) + pins(22, 28, 15, 8.3) + pins(22, 72, 15, 8.3) +
   R(26, 36, 9, 9, '#2b3036', 1) + C(30.5, 40.5, 2.4, '#e8e8e8', nos) + R(26, 55, 9, 9, '#2b3036', 1) + C(30.5, 59.5, 2.4, '#e8e8e8', nos) +
   R(46, 43, 14, 14, '#0c0d0e', 1) + C(66, 38, 2, '#ff4d4d', nos) +
   R(76, 33, 46, 34, SIL, 2) + T(99, 53, 'ESP32', 8.5, '#5b6168') + R(122, 33, 18, 34, '#0f4d3c', 1) +
   P('M126 37h10v6h-8v6h8v6h-8v6h8', 'none', `stroke="${CU}" stroke-width="1.6"`)],
 ['protoboard', () =>
   R(10, 10, 140, 78, '#f4f1ea', 4) + leg(16, 14, 144, 14, 1.4, '#e03131') + holes(18) + holes(23) + leg(16, 27, 144, 27, 1.4, '#3b82f6') +
   holes(34) + holes(39) + holes(44) + R(14, 47.5, 132, 4, '#dcd6c8', 1, nos) + holes(55) + holes(60) + holes(65) +
   leg(16, 71, 144, 71, 1.4, '#e03131') + holes(75) + holes(80) + leg(16, 84, 144, 84, 1.4, '#3b82f6')],
 ['cables', () => [['#e03131', 20, 70, 22], ['#2f7de1', 40, 132, 8], ['#f2c200', 62, 108, 34], ['#16a34a', 86, 146, 20]].map(([c, a, b, t]) =>
   wire(`M${a} 72C${a} ${t} ${b} ${t} ${b} 72`, c, 3.4) + R(a - 3, 70, 6, 11, BLK, 1) + leg(a, 81, a, 90, 1.8) + R(b - 3, 70, 6, 11, BLK, 1) + leg(b, 81, b, 90, 1.8)).join('')],
 ['led', () => [['#ff4d4d', 28], ['#36c96b', 54], ['#3b82f6', 80], ['#ffd43b', 106], ['#f1f3f5', 132]].map(([c, x]) => led(x, 12, c, 36)).join('')],
 ['rgb', () =>
   [[69, 62, 84], [76, 72, 94], [84, 86, 88], [91, 98, 86]].map(([x, x2, y]) => `<polyline points="${x},62 ${x},70 ${x2},76 ${x2},${y}" fill="none" stroke="${MET}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`).join('') +
   P('M66 58V28A14 14 0 0 1 94 28V58Z', '#eef1f6') + R(64, 58, 32, 4, '#eef1f6', 1) +
   C(74, 40, 5, '#ff4d4d', 'opacity=".75" stroke="none"') + C(86, 40, 5, '#36c96b', 'opacity=".75" stroke="none"') + C(80, 49, 5, '#3b82f6', 'opacity=".75" stroke="none"') +
   T(56, 82, 'R', 8, O) + T(66, 97, '−', 9, O) + T(94, 96, 'G', 8, O) + T(106, 84, 'B', 8, O)],
 ['resistencia', () => res(36, ['#e03131', '#e03131', '#8b4513', '#c9a227']) + res(68, ['#8b4513', '#1f2226', '#f08c00', '#c9a227']) +
   T(80, 20, '220 Ω', 9, O) + T(80, 90, '10 kΩ', 9, O)],
 ['pulsador', () => btn(50, 50, '#e9ecef') + btn(112, 50, '#e03131')],
 ['potenciometro', () =>
   leg(68, 66, 68, 92) + leg(80, 66, 80, 92) + leg(92, 66, 92, 92) + R(56, 24, 48, 44, BLUE, 4) + C(80, 46, 16, '#f1f3f5') +
   leg(80, 46, 90, 36, 3, '#868e96') + P('M108 30A30 30 0 0 1 112 58', 'none', `stroke="${CU}" stroke-width="2"`) + arrowHead(112, 58, 1.75, CU)],
 ['ldr', () =>
   leg(74, 50, 74, 92) + leg(86, 50, 86, 92) + C(80, 36, 16, '#f2e3c3') +
   P('M70 28h20v5h-20v5h20v5h-20', 'none', `stroke="#c2410c" stroke-width="1.8"`) +
   C(130, 22, 7, '#ffd43b') + rep(8, i => { const a = i * Math.PI / 4; return leg(130 + 10 * Math.cos(a), 22 + 10 * Math.sin(a), 130 + 14 * Math.cos(a), 22 + 14 * Math.sin(a), 1.8, '#f2c200'); }) +
   arrow(118, 30, 100, 36)],
 ['diodo', () => [36, 68].map(y => leg(16, y, 144, y) + R(56, y - 8, 48, 16, BLK, 3) + R(92, y - 8, 6, 16, '#d5d9dc', 0)).join('') + arrow(64, 52, 96, 52)],
 ['termistor', () =>
   leg(76, 48, 76, 92) + leg(84, 48, 84, 92) + P('M80 18C92 18 94 32 92 40C90 48 70 48 68 40C66 32 68 18 80 18Z', '#24292e') + T(112, 42, 't°', 14, O)],
 ['zumbador', () =>
   leg(44, 62, 44, 86) + leg(56, 62, 56, 80) + R(26, 28, 48, 34, BLK, 5) + C(50, 34, 3, '#0b0c0d', nos) + T(38, 52, '+', 12, '#fff') +
   leg(104, 62, 104, 82) + leg(116, 62, 116, 82) + R(86, 28, 48, 28, BLK, 5) + R(86, 54, 48, 8, GRN, 1) +
   T(50, 98, 'activo', 9, O, 600) + T(110, 98, 'pasivo', 9, O, 600)],
 ['tilt', () =>
   leg(72, 60, 72, 92) + leg(88, 60, 88, 92) + R(62, 18, 36, 44, '#d7dde2', 8) + C(80, 50, 9, '#8a9399') +
   P('M112 40A34 34 0 0 1 108 70', 'none', `stroke="${CU}" stroke-width="2"`) + arrowHead(108, 70, 1.9, CU) +
   P('M48 40A34 34 0 0 0 52 70', 'none', `stroke="${CU}" stroke-width="2"`) + arrowHead(52, 70, 1.25, CU)],
 ['pir', () =>
   leg(70, 70, 70, 92) + leg(80, 70, 80, 92) + leg(90, 70, 90, 92) + R(36, 56, 88, 14, GRN, 2) +
   P('M46 56A34 34 0 0 1 114 56Z', '#f7f6f0') + P('M63 56A17 34 0 0 1 97 56', 'none', 'opacity=".5"') + leg(80, 22, 80, 56, 1.2, '#c9c6b8') +
   P('M52 42H108', 'none', 'opacity=".4"') + P('M62 30H98', 'none', 'opacity=".4"') + R(40, 60, 8, 6, '#f08c00', 1, nos) + R(112, 60, 8, 6, '#f08c00', 1, nos)],
 ['dht11', () =>
   leg(68, 70, 68, 92) + leg(80, 70, 80, 92) + leg(92, 70, 92, 92) + R(56, 12, 48, 58, '#3b82c4', 3) +
   rep(20, i => R(62 + (i % 4) * 9.5, 18 + Math.floor(i / 4) * 10, 7, 6, '#1f5d94', 1, nos))],
 ['ultrasonico', () =>
   leg(68, 74, 68, 92) + leg(76, 74, 76, 92) + leg(84, 74, 84, 92) + leg(92, 74, 92, 92) + R(12, 24, 136, 50, BLUE, 4) +
   [44, 116].map(x => C(x, 48, 21, SIL) + C(x, 48, 15, '#4a5056') + rep(3, i => leg(x - 10, 42 + i * 6, x + 10, 42 + i * 6, 1, '#707780'))).join('') +
   R(70, 30, 20, 8, SIL, 4) + P('M34 14q10 -8 20 0', 'none', `stroke="${CU}" stroke-width="1.6"`) + P('M28 8q16 -10 32 0', 'none', `stroke="${CU}" stroke-width="1.6"`)],
 ['display7', () =>
   rep(5, i => leg(24 + i * 8, 82, 24 + i * 8, 92, 2)) + R(14, 16, 52, 66, '#26292d', 3) + seg8(28, 26, 22) +
   rep(6, i => leg(84 + i * 11, 72, 84 + i * 11, 82, 2)) + R(74, 30, 76, 42, '#26292d', 3) + [80, 96, 112, 128].map(x => seg8(x, 40, 10.5)).join('')],
 ['hc595', () => dip(30, 32, 100, 8, '74HC595')],
 ['oled', () =>
   R(34, 12, 92, 76, '#1f4e8c', 4) + pins(68, 19, 4) + [[39, 17], [121, 17], [39, 83], [121, 83]].map(([x, y]) => C(x, y, 2.5, '#0e2a4f', nos)).join('') +
   R(40, 26, 80, 54, '#0b0f14', 2) + T(80, 50, 'Hola', 14, '#7fd3ff') + T(80, 67, '23,5 °C', 9, '#7fd3ff', 600)],
 ['gy6500', () =>
   rep(7, i => leg(56 + i * 8, 74, 56 + i * 8, 92, 2)) + R(42, 20, 76, 54, '#5b3fa8', 3) + pins(56, 68, 7) + R(66, 32, 22, 22, BLK, 2) +
   arrow(77, 43, 108, 43, '#ffd43b') + arrow(77, 43, 77, 16, '#ffd43b') + T(110, 56, 'X', 9, '#ffd43b') + T(68, 24, 'Y', 9, '#ffd43b')],
 ['pn2222', () => to92(52) + to92(108)],
 ['rele', () =>
   R(10, 26, 140, 50, BLUE, 3) + pins(18, 42, 3, 8) + T(18, 56, 'S', 7) + T(26, 56, '+', 8) + T(34, 56, '−', 8) +
   R(48, 30, 52, 42, '#1f5fbf', 2) + T(74, 50, 'RELÉ', 9, '#dbe7ff') + T(74, 61, '5 V', 7, '#dbe7ff', 600) + C(40, 68, 2.4, '#ff4d4d', nos) +
   R(108, 32, 34, 38, '#2fa36b', 2) + [40, 51, 62].map(y => C(125, y, 4, SIL) + leg(122.5, y, 127.5, y, 1.2, '#555')).join('')],
 ['alimentacion', () =>
   wire('M30 26C30 6 64 6 86 44', '#e03131', 2.4) + wire('M44 24C46 10 70 14 90 46', '#1f2226', 2.4) +
   R(16, 30, 42, 62, '#2b2f33', 4) + C(30, 26, 4, SIL) + R(39, 21, 10, 8, SIL, 1) + R(16, 50, 42, 18, '#ffd43b', 0) + T(37, 63, '9 V', 11, BLK) +
   R(74, 34, 76, 42, GRN, 3) + R(80, 44, 16, 22, BLK, 2) + C(88, 55, 3, '#555', nos) + R(104, 40, 9, 11, '#ffd43b', 1) + R(104, 58, 9, 11, '#ffd43b', 1) +
   pins(128, 42, 2, 7) + pins(128, 66, 2, 7) + T(132, 57, '5V', 7) + T(108, 82, '3V3 · 5V', 8, O, 600)],
 ['l293d', () => dip(30, 32, 100, 8, 'L293D')],
 ['motor', () =>
   wire('M38 50C24 50 22 36 10 34', '#e03131', 2.4) + wire('M38 62C24 62 22 74 10 76', '#1f2226', 2.4) +
   R(36, 42, 10, 28, '#9aa3a8', 2) + R(42, 36, 56, 40, SIL, 8) + leg(98, 56, 118, 56, 3) +
   `<ellipse cx="120" cy="56" rx="6" ry="34" fill="#f08c00"/>` + C(120, 56, 5, '#495057')],
 ['servo', () =>
   [['#7a4a2a', 48], ['#e03131', 52], ['#f08c00', 56]].map(([c, y]) => wire(`M122 ${y}C136 ${y} 136 ${y + 22} 150 ${y + 26}`, c, 2.4)).join('') +
   R(26, 44, 108, 10, BLUE, 2) + R(38, 34, 84, 40, BLUE, 3) + C(60, 54, 10, '#f1f3f5') +
   leg(60, 54, 86, 26, 10, O) + leg(60, 54, 86, 26, 7, '#f1f3f5') + C(60, 54, 3, '#868e96', nos)],
 ['paso', () =>
   ['#2f7de1', '#e64980', '#f2c200', '#f08c00', '#e03131'].map((c, i) => wire(`M${44 + i * 3} 84C${44 + i * 3} 98 ${108 + i * 4} 96 ${108 + i * 4} 76`, c, 2)).join('') +
   C(50, 48, 30, SIL) + C(50, 48, 22, '#b2b8bd') + C(50, 40, 5, '#868e96') + R(41, 76, 18, 9, BLUE, 2) +
   R(96, 16, 56, 58, GRN, 3) + R(102, 26, 28, 12, BLK, 1) + rep(4, i => C(142, 26 + i * 9, 2.6, '#ff4d4d', nos)) + R(104, 64, 28, 10, '#f1f3f5', 1)],
 ['joystick', () =>
   rep(5, i => leg(64 + i * 8, 84, 64 + i * 8, 94, 2)) + R(42, 14, 76, 70, BLK, 3) + C(80, 49, 24, '#2b2f33') + C(80, 49, 17, '#3a3f45') +
   C(80, 49, 12, '#141516') + C(80, 49, 7, 'none', 'opacity=".5"') +
   arrowHead(80, 17, -Math.PI / 2, CU) + arrowHead(80, 81, Math.PI / 2, CU) + arrowHead(48, 49, Math.PI, CU) + arrowHead(112, 49, 0, CU)],
 ['teclado', () =>
   R(68, 76, 24, 16, '#d9dde1', 1) + rep(8, i => leg(70 + i * 2.9, 92, 70 + i * 2.9, 96, 1.2)) + R(34, 8, 92, 70, BLK, 4) +
   ['123A', '456B', '789C', '*0#D'].map((r, j) => [...r].map((k, i) =>
     R(40 + i * 21, 14 + j * 15.5, 17, 12, i == 3 ? '#ffc9c9' : '#e9ecef', 2) + T(48.5 + i * 21, 23.5 + j * 15.5, k, 8.5, BLK)).join('')).join('')],
 ['ir', () =>
   R(18, 12, 40, 80, BLK, 8) + C(38, 22, 4, '#e03131') + rep(12, i => C(29 + (i % 3) * 9, 36 + Math.floor(i / 3) * 12, 3, '#6b7280')) + C(38, 10, 3, '#adb5bd') +
   [0, 1, 2].map(i => P(`M${66 + i * 8} ${18 - i * 2}q${6 + i * 2} ${12 + i * 3} 0 ${24 + i * 6}`, 'none', `stroke="${CU}" stroke-width="1.8" stroke-dasharray="3 3"`)).join('') +
   leg(112, 62, 112, 90) + leg(121, 62, 121, 90) + leg(130, 62, 130, 90) + R(104, 38, 34, 24, BLK, 3) + C(121, 44, 8, '#3a3f45') +
   led(86, 52, '#e7ecf5', 18, 6)],
 ['rfid', () =>
   R(14, 12, 96, 76, BLUE, 3) + R(24, 20, 76, 50, 'none', 8, `stroke="${CU}" stroke-width="2"`) + R(30, 26, 64, 38, 'none', 6, `stroke="${CU}" stroke-width="2"`) +
   R(52, 38, 20, 14, BLK, 1) + pins(26, 80, 8, 9.4) +
   `<g transform="rotate(14 126 50)">${R(102, 30, 50, 32, '#f8f9fa', 4)}${R(108, 38, 12, 9, '#e6c068', 1)}${T(136, 56, 'RFID', 8, '#495057')}</g>`]
];

/* Dibujo genérico: un módulo con pines y el nombre corto de la pieza */
const generic = name => {
  const w = String(name || '?').split(/[ (),]+/).filter(Boolean);
  const t = (w.find(x => /\d/.test(x) && /[A-Z]/.test(x)) || w.find(x => /^[A-Z0-9-]{2,}$/.test(x)) || w[0] || '?').slice(0, 12).replace(/[<&]/g, '');   /* mejor el modelo (BME280) que "Sensor" */
  return rep(6, i => leg(56 + i * 9.6, 74, 56 + i * 9.6, 90, 2)) + R(30, 18, 100, 56, '#3a4a44', 5) + pins(56, 68, 6, 9.6) +
    R(46, 30, 68, 26, '#1f2226', 3) + T(80, 47, t, t.length > 8 ? 9 : 11, '#d7dadd');
};
window.kitArt = (id, name) => {
  const a = A.find(([k]) => k == id) || [id, () => generic(name)];
  return `<svg viewBox="0 0 160 100" aria-hidden="true" focusable="false"><g stroke="${O}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">${a[1]()}</g></svg>`;
};
})();
