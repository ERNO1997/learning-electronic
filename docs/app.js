/* Barra lateral, buscador y "Mis proyectos".
   El script de index.html guarda sus datos dentro de un bloque { }, así que no son globales:
   al terminar llama a window.labReady({esc, codeBlock, goTo, L, MODS, KIT, SCH, ampBars}) y desde aquí se usan. */
(function(){
const P = () => window.PROYECTOS || [];
const SK = () => window.SKETCHES || {};

/* Tipos de cable: nombre y color (los mismos en el dibujo, la tabla y la leyenda) */
const K = {d:['Digital','#2f7de1'], p:['PWM','#8b5cf6'], a:['Analógica','#16a34a'], i:['I2C','#d08a3a'],
           s:['74HC595','#0ea5a4'], v3:['3V3','#f08c00'], v5:['5 V','#e03131'], g:['GND','#868e96']};
const CATS = [['LED',/\bLEDs?\b(?! RGB)/],['LED RGB',/RGB/],['Pulsador',/Pulsador/],['Joystick',/Joystick/],['Teclado',/Teclado/],
  ['Potenciómetro',/Potenci/],['OLED',/OLED/],['GY-6500',/GY-6500/],['Display 7 seg.',/74HC595|Display/],
  ['Zumbador',/Zumbador/],['Servo',/Servo/],['Motor DC',/Motor|L293D/]];
const ADC2 = [0,2,4,12,13,14,15,25,26,27];

const gpio = e => { const m = /D(\d+)/.exec(e); return m ? +m[1] : null; };
const isEsp = e => /^(D\d|3V3|GND|VIN|5 V|VP|VN|RX2|TX2)/.test(e);
const pinOrder = e => /^3V3/.test(e) ? 0 : /^(5 V|VIN)/.test(e) ? 1 : /^GND/.test(e) ? 2 : 10 + (gpio(e) ?? 99);
const pinName = n => ({36:'VP (D36)',39:'VN (D39)',16:'RX2 (D16)',17:'TX2 (D17)'})[n] || 'D' + n;
const cats = p => CATS.filter(([, r]) => p.comps.some(c => r.test(c.n))).map(c => c[0]);
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const strip = s => String(s).replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ');

let api, lessonT = n => '', highlight = () => {}, routed = () => {};
const ICO = { inicio: '⌂', como: '?', chuleta: '{}', pines: '⌁', esquemas: '⏚', kit: '▣', librerias: '≡', problemas: '!', despues: '→', ideas: '✦', proyectos: '▤', 'prj-pines': '⌗' };
const CH = () => window.CHULETA || [];
const PZ = () => window.PIEZAS || [];
const kitRow = pz => [pz.n, pz.d || '', pz.l || ''];

/* ---------- Dibujo de conexiones ---------- */
function diagram(p){
  const { esc } = api;
  const ws = p.w.filter(w => isEsp(w.e));
  const left = [...new Set(ws.map(w => w.e))].sort((a, b) => pinOrder(a) - pinOrder(b));
  const RH = 22, X1 = 10, W1 = 150, X2 = 470, W2 = 230, top = 10;
  const ly = e => top + 32 + left.indexOf(e) * RH + RH / 2;
  let y = top, boxes = '', rows = [];
  for (const c of p.comps) {
    const cw = ws.filter(w => w.c == c.id);
    if (!cw.length) continue;
    boxes += `<rect x="${X2}" y="${y}" width="${W2}" height="${30 + cw.length * RH + 6}" rx="8" fill="var(--bg)" stroke="var(--line)" stroke-width="1.5"/>
      <text x="${X2 + 12}" y="${y + 20}" font-size="13.5" font-weight="700" fill="var(--ink)">${esc(c.n)}</text>`;
    cw.forEach((w, i) => {
      const ry = y + 32 + i * RH + RH / 2;
      rows.push([w, ry]);
      boxes += `<text x="${X2 + 14}" y="${ry + 4.5}" font-size="12.5" fill="var(--mut)">${esc(w.p)}</text>`;
    });
    y += 30 + cw.length * RH + 6 + 14;
  }
  const lh = 32 + left.length * RH + 8;
  const H = Math.max(y, top + lh) + 6;
  let s = `<rect x="${X1}" y="${top}" width="${W1}" height="${lh}" rx="8" fill="var(--pcb)"/>
    <text x="${X1 + 12}" y="${top + 21}" font-size="14" font-weight="800" fill="#fff">ESP32</text>`;
  left.forEach(e => {
    const yy = ly(e);
    s += `<text x="${X1 + W1 - 12}" y="${yy + 4.5}" font-size="12.5" font-weight="600" text-anchor="end" fill="#e8f2ee" font-family="JetBrains Mono,monospace">${esc(e)}</text>`;
  });
  let lines = '', marks = '';
  rows.forEach(([w, ry]) => {
    const y1 = ly(w.e), col = (K[w.k] || K.d)[1], x1 = X1 + W1, mx = (x1 + X2) / 2;
    lines += `<path d="M${x1} ${y1}C${mx} ${y1} ${mx} ${ry} ${X2} ${ry}" fill="none" stroke="${col}" stroke-width="2.2"${w.v ? ' stroke-dasharray="6 4"' : ''} opacity=".9"/>`;
    marks += `<circle cx="${x1}" cy="${y1}" r="3.5" fill="${col}"/><circle cx="${X2}" cy="${ry}" r="3.5" fill="${col}"/>`;
    if (w.r) marks += `<rect x="${X2 - 70}" y="${ry - 9}" width="54" height="18" rx="4" fill="var(--bg)" stroke="${col}"/>
      <text x="${X2 - 43}" y="${ry + 4}" font-size="11.5" font-weight="700" text-anchor="middle" fill="var(--ink)">${esc(w.r)}</text>`;
  });
  return `<svg viewBox="0 0 710 ${H}" role="img" aria-label="Conexiones de ${esc(p.t)}">${boxes}${s}${lines}${marks}</svg>`;
}
function legend(p){
  const used = [...new Set(p.w.map(w => w.k))];
  return `<div class="lgd">${used.map(k => `<span><i style="background:${K[k][1]}"></i>${K[k][0]}</span>`).join('')}${p.w.some(w => w.v) ? '<span><i class="dash"></i>supuesto: compruébalo</span>' : ''}</div>`;
}
function wireTable(p){
  const { esc } = api;
  let h = '<div class="scroll"><table class="wt"><thead><tr><th>Pin del ESP32</th><th>Va a</th><th>Detalles</th></tr></thead><tbody>';
  for (const c of p.comps) {
    const cw = p.w.filter(w => w.c == c.id);
    if (!cw.length) continue;
    h += `<tr class="grp"><td colspan="3">${esc(c.n)}${c.l ? ` · <a href="#l${c.l}">lección ${c.l}</a>` : ''}</td></tr>`;
    h += cw.map(w => `<tr><td><span class="dot" style="background:${(K[w.k] || K.d)[1]}"></span>${esc(w.e)}</td><td>${esc(w.p)}${w.r ? `<span class="res">${esc(w.r)}</span>` : ''}</td>
      <td class="pn">${[/^v|^g/.test(w.k) ? '' : K[w.k][0], w.n ? esc(w.n) : ''].filter(Boolean).join(' · ')}${w.v ? '<span class="vf" title="No sale del código: es lo habitual en el curso">verifica</span>' : ''}</td></tr>`).join('');
  }
  return h + '</tbody></table></div>';
}

/* ---------- Mis proyectos ---------- */
function projectBody(p){
  const { codeBlock, esc } = api;
  const code = SK()[p.id];
  const cmd = `pio run -e ${p.id} -t upload -t monitor`;   /* cada programa tiene su entorno en platformio.ini */
  let h = `<div class="full"><p>${p.d}</p><p class="file" style="margin-top:6px">Archivo: <code>${esc(p.f)}</code></p></div>`;
  h += `<div><h4>Componentes</h4><ul>${p.comps.map(c => `<li>${esc(c.n)}${c.l ? ` · <a href="#l${c.l}">Lección ${c.l}: ${esc(lessonT(c.l))}</a>` : ''}</li>`).join('')}</ul></div>`;
  h += `<div><h4>Qué practica</h4><ul>${p.con.map(([t, id]) => `<li>${id ? `<a href="#${id}">${esc(t)}</a>` : esc(t)}</li>`).join('')}</ul></div>`;
  h += `<div class="full"><h4>Cómo se conecta</h4><div class="wd">${diagram(p)}</div>${legend(p)}</div>`;
  h += `<div class="full"><h4>Tabla de conexiones</h4>${wireTable(p)}${p.extra ? `<p style="margin-top:10px">${p.extra}</p>` : ''}</div>`;
  if (p.notas) h += `<div class="full prj-notes"><h4>Fíjate en esto</h4><ul>${p.notas.map(n => `<li>${n}</li>`).join('')}</ul></div>`;
  h += `<div class="full"><h4>Probarlo</h4>${codeBlock('Terminal, desde la raíz del proyecto', cmd)}</div>`;
  h += `<div class="full"><h4>El código</h4>${code ? codeBlock(p.f, code) : '<p>Falta el código: ejecuta <code>node docs/tools/embed-sketches.mjs</code>.</p>'}</div>`;
  return h;
}
function pinsTable(){
  const { esc } = api;
  const use = {};
  P().forEach(p => p.w.forEach(w => {
    const n = gpio(w.e); if (n == null || !isEsp(w.e)) return;
    (use[n] ||= []).push({ p, w, c: p.comps.find(c => c.id == w.c) });
  }));
  const rows = Object.keys(use).map(Number).sort((a, b) => a - b).map(n => {
    const u = use[n], tags = [];
    if (n >= 34) tags.push('<span class="pw io" title="GPIO 34–39: solo entrada y sin pull-up interno">solo entrada</span>');
    if (ADC2.includes(n) && u.some(x => x.w.k == 'a')) tags.push('<span class="pw a2" title="ADC2 no lee si el Wi-Fi está encendido">ADC2</span>');
    if (n == 21 || n == 22) tags.push(`<span class="pw i2c">I2C ${n == 21 ? 'SDA' : 'SCL'}</span>`);
    return `<tr><td data-l="Pin">${pinName(n)}${tags.join('')}</td><td data-l="Lo usan">${u.map(x =>
      `<span class="use"><a href="#pr-${x.p.id}">${esc(x.p.t)}</a>: <span class="pn">${esc(x.c ? x.c.n : x.w.c)}, ${esc(x.w.p)}</span></span>`).join('<br>')}</td></tr>`;
  }).join('');
  return `<div class="scroll"><table class="stack pins-t"><thead><tr><th>Pin</th><th>Lo usan</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
function buildProjects(){
  const { esc } = api;
  const host = document.querySelector('#proyectos .wrap');
  if (!host) return;
  const ps = P();
  const all = [...new Set(ps.flatMap(cats))];
  host.innerHTML = `<div class="prj-list"><h2>Mis proyectos</h2>
   <p class="prj-intro">Los programas de <code>sketches/</code> y el de <code>src/main.cpp</code>, con sus piezas, sus conexiones y el código real. Las conexiones salen de los pines del código. Lo que no sale de él, como las resistencias o de dónde viene la alimentación, está marcado con <span class="vf">verifica</span> y con línea discontinua.</p>
   <div class="chips" role="group" aria-label="Filtrar por componente"><button type="button" class="chip" data-cat="" aria-pressed="true">Todos (${ps.length})</button>${all.map(c => `<button type="button" class="chip" data-cat="${esc(c)}" aria-pressed="false">${esc(c)} (${ps.filter(p => cats(p).includes(c)).length})</button>`).join('')}</div>
   <div id="prjList">${ps.map((p, i) => `<details class="prj" id="pr-${p.id}" data-cats="${esc(cats(p).join('|'))}"><summary><span class="ico">${i + 1}</span><span class="tt"><h3>${esc(p.t)}</h3><span class="tags">${p.cur ? '<span class="tag cur">Compila ahora</span>' : ''}${cats(p).map(c => `<span class="tag">${esc(c)}</span>`).join('')}</span></span><span class="chev"></span></summary><div class="prj-b"></div></details>`).join('')}</div></div>
   <div class="prj-pins" id="prjPinsWrap"><h2 id="prj-pines">Pines que usan tus proyectos</h2>
   <p class="prj-intro">Para no repetir un pin cuando juntes dos montajes, y para ver de un vistazo los pines con limitaciones.</p>
   <div style="margin-top:16px">${pinsTable()}</div></div>`;
  host.addEventListener('toggle', e => {
    const d = e.target;
    if (d.classList && d.classList.contains('prj') && d.open) {
      const b = d.querySelector('.prj-b');
      if (!b.dataset.r) { b.dataset.r = 1; b.innerHTML = projectBody(ps.find(p => 'pr-' + p.id == d.id)); }
    }
  }, true);
  host.querySelector('.chips').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (b) filterProjects(b.dataset.cat);
  });
}
function filterProjects(cat){
  document.querySelectorAll('#proyectos .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.cat == cat));
  document.querySelectorAll('#prjList .prj').forEach(d => d.hidden = !!cat && !d.dataset.cats.split('|').includes(cat));
}

/* ---------- Chuleta de código ---------- */
function buildCheat(){
  const { esc } = api, C = CH();
  const pines = document.getElementById('pines');
  if (!C.length || !pines) return;
  const used = {};
  P().forEach(p => p.con.forEach(([, id]) => { const u = used[id] ||= []; if (!u.includes(p)) u.push(p); }));
  const groups = [...new Set(C.map(c => c.g))];
  const card = c => `<article class="ch" id="${c.id}"><h4>${esc(c.t)}</h4><p>${c.d}</p><pre><code>${esc(c.c)}</code></pre>
    <div class="ch-f"><span>Se explica en la <a href="#l${c.l}">lección ${c.l}</a></span>${used[c.id] ? `<span>Lo usan: ${used[c.id].map(p => `<a href="#pr-${p.id}">${esc(p.t)}</a>`).join(', ')}</span>` : ''}</div></article>`;
  const sec = document.createElement('section');
  sec.className = 'band ref';
  sec.innerHTML = `<div class="wrap"><details class="refd" id="chuleta"><summary><h2>Chuleta de código</h2><span class="chev"></span></summary>
    <p class="prj-intro">Las ideas de programación que practican tus proyectos, cada una con un ejemplo corto. Si quieres la explicación con calma, cada ficha te lleva a su lección.</p>
    ${groups.map(g => `<div class="ch-g"><h3>${esc(g)}</h3><div class="ch-grid">${C.filter(c => c.g == g).map(card).join('')}</div></div>`).join('')}</details></div>`;
  pines.closest('section').after(sec);
}

/* ---------- Páginas de las piezas del kit ----------
   Se rellenan al abrirlas. Montaje y código salen de las lecciones (L), no se copian. */
function buildPieces(){
  const kit = document.getElementById('kit');
  if (!PZ().length || !kit) return;
  const sec = document.createElement('section');
  sec.className = 'band'; sec.id = 'piezas';
  sec.innerHTML = `<div class="wrap">${PZ().map(p => `<article class="pz" id="k-${p.id}"></article>`).join('')}</div>`;
  kit.closest('section').after(sec);
}
function pieceBody(p){
  const { esc, codeBlock, L, SCH = {} } = api, k = kitRow(p);
  const lessons = String(k[2]).split(/,\s*/).filter(Boolean).map(Number);
  const prjs = p.pr ? P().filter(x => x.comps.some(c => p.pr.test(c.n))) : [];
  const les = n => L.find(l => l.n == n) || { t: '' };
  let wires = '', codes = '';
  (p.from || []).forEach(f => {
    const l = les(f.l);
    const rows = f.w && l.wire ? l.wire.filter(w => f.w === true || f.w.test(w[0])) : [];
    if (rows.length) wires += `<div class="scroll"><table class="stack pz-w"><thead><tr><th>Desde</th><th>Va a</th></tr></thead><tbody>${rows.map(w => `<tr><td data-l="Desde">${w[0].replace(/^[\wÀ-ÿ -]{1,12}: (.)/, (m, c) => c.toUpperCase())}</td><td data-l="Va a">${w[1]}</td></tr>`).join('')}</tbody></table></div><p class="pz-src">Montaje de la <a href="#l${f.l}">lección ${f.l}: ${esc(l.t)}</a></p>`;
    (f.c || []).forEach(i => { if (l.code && l.code[i]) codes += codeBlock(`Lección ${f.l} · ${l.code[i][0]}`, l.code[i][1]); });
  });
  (p.code || []).forEach(([t, c]) => codes += codeBlock(t, c));
  let h = `<header class="pz-head"><div class="pz-art">${window.kitArt ? kitArt(p.id, k[0]) : ''}</div><div><p class="pz-kind">${p.kit === false ? 'Comprado aparte' : 'Pieza del kit'}</p><h2>${esc(k[0])}</h2><p class="pz-lead">${esc(k[1])}</p>
    ${lessons.length ? `<div class="kl">${lessons.length > 1 ? 'Lecciones' : 'Lección'} ${lessons.map(n => `<a href="#l${n}" title="${esc(les(n).t)}">${n}</a>`).join('')}</div>` : ''}</div></header><div class="prj-b">`;
  if (p.how) h += `<div class="full"><h4>Cómo funciona</h4>${p.how.map(x => `<p>${x}</p>`).join('')}</div>`;
  if (p.pins) h += `<div><h4>Sus patas</h4><div class="scroll"><table class="pz-p"><tbody>${p.pins.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody></table></div></div>`;
  if (p.tips) h += `<div class="prj-notes${p.pins ? '' : ' full'}"><h4>Ojo con esto</h4><ul>${p.tips.map(t => `<li>${t}</li>`).join('')}</ul></div>`;
  const schs = [].concat(p.sch || []).filter(s => SCH[s]).map(s => `<div class="sch">${SCH[s]}</div>`).join('');
  if (wires || schs || p.conn) h += `<div class="full"><h4>Cómo se conecta</h4>${p.conn ? `<ul class="pz-c">${p.conn.map(t => `<li>${t}</li>`).join('')}</ul>` : ''}${schs}${wires}</div>`;
  if (p.warn) h += `<div class="full warn pz-warn"><h4>⚠ Cuidado</h4><ul>${p.warn.map(t => `<li>${t}</li>`).join('')}</ul></div>`;
  const deep = (window.PIEZAS_FONDO || {})[p.id];
  if (deep) h += `<div class="full pz-deep"><h3>Por dentro</h3>${deep}</div>`;
  if (codes) h += `<div class="full"><h4>Código de ejemplo</h4>${codes}</div>`;
  if (lessons.length || prjs.length) h += `<div class="full"><h4>Dónde aparece</h4><ul>${lessons.map(n => `<li><a href="#l${n}">Lección ${n}: ${esc(les(n).t)}</a></li>`).join('')}${prjs.map(x => `<li><a href="#pr-${x.id}">Proyecto: ${esc(x.t)}</a></li>`).join('')}</ul></div>`;
  return h + '</div>';
}

/* ---------- Barra lateral ---------- */
function buildSidebar(){
  const { esc, L, MODS } = api;
  const nav = document.getElementById('sbNav');
  const refs = [...document.querySelectorAll('details.refd[id]')].map(d => [d.id, d.querySelector('summary h2').textContent]);
  const short = { chuleta: 'Código', pines: 'Pines del ESP32', esquemas: 'Esquemas y símbolos', kit: 'Tu kit', librerias: 'Librerías', problemas: 'Cuando algo falla', despues: 'Siguiente nivel', ideas: 'Ideas futuras' };
  const refT = Object.fromEntries(refs);
  const link = (id, t, ico) => `<a href="#${id}"><span class="n">${ico}</span><span>${esc(t)}</span></a>`;
  const grp = ids => ids.filter(id => refT[id]).map(id => link(id, short[id] || refT[id], ICO[id] || '•')).join('');
  nav.innerHTML = `${link('inicio', 'Inicio', ICO.inicio)}
    <div class="sb-h">Lecciones <span class="sb-cnt" id="sbTot"></span></div>
    ${MODS.map(m => `<details data-mod="${m.id}"><summary><span class="sb-mt">${esc(m.t.replace(/^Parte (\d+) · /, '$1 · '))}</span><span class="sb-cnt" data-cnt="${m.id}"></span></summary><div class="sub">${
      L.filter(l => l.m == m.id).map(l => `<a href="#l${l.n}" data-les="${l.n}"><span class="n">${l.n}</span><span>${esc(l.t)}</span></a>`).join('')}</div></details>`).join('')}
    <div class="sb-h">Mis proyectos</div>
    <details data-mod="proyectos"><summary><a href="#proyectos">Todos los proyectos</a><span class="sb-cnt">${P().length}</span></summary><div class="sub">${
      P().map((p, i) => `<a href="#pr-${p.id}"><span class="n">${i + 1}</span><span>${esc(p.t)}</span></a>`).join('')}<a href="#prj-pines"><span class="n">⌗</span><span>Pines que usan</span></a></div></details>
    <div class="sb-h">Chuletas</div>${grp(['chuleta', 'pines', 'esquemas'])}
    <div class="sb-h">Referencia</div>${grp(['kit', 'librerias', 'problemas', 'despues', 'ideas'])}`;
  nav.querySelectorAll('a[href^="#"]').forEach(a => a.insertAdjacentHTML('beforeend', '<span class="sb-nt" data-nt title="Abrir en una pestaña nueva (o Ctrl/⌘ + clic)" aria-hidden="true">+</span>'));

  const sb = document.getElementById('sb');
  const close = () => document.body.classList.remove('sb-open');
  document.getElementById('sbTog').addEventListener('click', () => { document.body.classList.add('sb-open'); });
  document.getElementById('sbBd').addEventListener('click', close);
  sb.addEventListener('click', e => { if (e.target.closest('a')) close(); });
  addEventListener('keydown', e => { if (e.key == 'Escape') close(); });

  /* Lecciones hechas: se leen de las propias lecciones (clase .ok) */
  const refresh = () => {
    nav.querySelectorAll('a[data-les]').forEach(a => {
      const d = document.getElementById('l' + a.dataset.les);
      a.classList.toggle('ok', !!d && d.classList.contains('ok'));
    });
    MODS.forEach(m => {
      const ls = L.filter(l => l.m == m.id), ok = ls.filter(l => { const d = document.getElementById('l' + l.n); return d && d.classList.contains('ok'); }).length;
      nav.querySelector(`[data-cnt="${m.id}"]`).textContent = `${ok}/${ls.length}`;
    });
    nav.querySelector('#sbTot').textContent = `${nav.querySelectorAll('a[data-les].ok').length}/${L.length}`;
  };
  refresh();
  document.addEventListener('change', () => setTimeout(refresh));

  /* Resaltar la vista actual (lo llama route) */
  highlight = (id, key) => {
    nav.querySelectorAll('.on').forEach(x => x.classList.remove('on'));
    const a = nav.querySelector(`a[href="#${id}"]`) || nav.querySelector(`a[href="#${key}"]`);
    if (!a) return;
    a.classList.add('on');
    const det = a.closest('details');
    nav.querySelectorAll('details[open]').forEach(d => { if (d != det) d.open = false; });
    if (det) { det.querySelector('summary').classList.add('on'); det.open = true; }
    const sr = sb.querySelector('.sb-scroll'), ar = a.getBoundingClientRect(), br = sr.getBoundingClientRect();
    if (ar.top < br.top || ar.bottom > br.bottom) sr.scrollTop += ar.top - br.top - br.height / 3;
  };
}

/* ---------- Buscador ---------- */
function buildSearch(){
  const { L, KIT } = api;
  const idx = [];
  L.forEach(l => idx.push({ k: 'Lección', t: `${l.n}. ${l.t}`, id: 'l' + l.n, txt: strip(JSON.stringify(l).replace(/\\n/g, ' ')) }));
  P().forEach(p => idx.push({ k: 'Proyecto', t: p.t, id: 'pr-' + p.id,
    txt: strip([p.d, p.f, ...p.comps.map(c => c.n), ...p.con.map(c => c[0]), ...p.w.map(w => `${w.e} ${w.p} ${w.n || ''}`), ...(p.notas || []), SK()[p.id] || ''].join(' ')) }));
  PZ().forEach(p => idx.push({ k: 'Pieza', t: kitRow(p)[0], id: 'k-' + p.id, txt: strip([kitRow(p)[1], ...(p.how || []), ...(p.tips || []), ...(p.conn || []), ...(p.warn || []), ...(p.pins || []).flat(), ((window.PIEZAS_FONDO || {})[p.id] || '').replace(/<svg[\s\S]*?<\/svg>/g, ' ')].join(' ')) }));
  CH().forEach(c => idx.push({ k: 'Chuleta', t: c.t, id: c.id, txt: strip(`${c.d} ${c.c}`) }));
  KIT.forEach(k => idx.push({ k: 'Kit', t: k[0], id: 'kit', txt: strip(k.join(' · lecciones ')) }));
  document.querySelectorAll('details.refd[id]:not(#chuleta)').forEach(d => idx.push({ k: 'Referencia', t: d.querySelector('summary h2').textContent, id: d.id, txt: strip(d.textContent) }));
  idx.forEach(e => { e.nt = norm(e.t); e.nx = norm(e.txt); });

  const q = document.getElementById('sbQ'), box = document.getElementById('sbRes'), { esc } = api;
  let res = [], sel = 0;
  const snip = (e, terms) => {
    const i = e.nx.indexOf(terms[0]);
    if (i < 0) return e.txt.slice(0, 90);
    const a = Math.max(0, i - 30);
    return (a ? '…' : '') + e.txt.slice(a, a + 95).trim() + '…';
  };
  const show = () => {
    const v = norm(q.value.trim());
    if (!v) { box.classList.remove('show'); box.innerHTML = ''; return; }
    const terms = v.split(/\s+/);
    res = idx.map(e => {
      if (!terms.every(t => e.nt.includes(t) || e.nx.includes(t))) return null;
      let s = terms.filter(t => e.nt.includes(t)).length * 10 + terms.reduce((n, t) => n + Math.min(5, e.nx.split(t).length - 1), 0);
      if (e.k == 'Kit') s -= 2;
      return [s, e];
    }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 14).map(x => x[1]);
    sel = 0;
    box.classList.add('show');
    box.innerHTML = res.length ? res.map((e, i) => `<a href="#${e.id}" data-i="${i}"${i == sel ? ' class="sel"' : ''}><b><span class="k">${e.k}</span>${esc(e.t)}</b><small>${esc(snip(e, terms))}</small></a>`).join('')
      : '<p>Nada encontrado. Prueba con otra palabra (por ejemplo "pull-up", "D34" o "servo").</p>';
  };
  const go = e => {
    if (!e) return;
    navigate(e.id);
    document.body.classList.remove('sb-open');
  };
  q.addEventListener('input', show);
  q.addEventListener('keydown', e => {
    if (e.key == 'ArrowDown' || e.key == 'ArrowUp') {
      e.preventDefault();
      if (!res.length) return;
      sel = (sel + (e.key == 'ArrowDown' ? 1 : res.length - 1)) % res.length;
      box.querySelectorAll('a').forEach((a, i) => a.classList.toggle('sel', i == sel));
      box.querySelector('a.sel').scrollIntoView({ block: 'nearest' });
    } else if (e.key == 'Enter') { e.preventDefault(); go(res[sel]); }
    else if (e.key == 'Escape') { q.value = ''; show(); q.blur(); }
  });
  box.addEventListener('click', e => { const a = e.target.closest('a[data-i]'); if (a) { e.preventDefault(); go(res[+a.dataset.i]); } });
  addEventListener('keydown', e => {
    if (e.key == '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      e.preventDefault(); document.body.classList.add('sb-open'); q.focus();
    }
  });
}

/* ---------- Pestañas ----------
   Cada pestaña recuerda una vista (#id), su título y hasta dónde bajaste.
   Barra lateral: cambia la pestaña actual (su "+" abre otra).
   Enlaces dentro del contenido: abren su página en una pestaña nueva (o vuelven a la que ya la tenga).
   Ctrl/⌘ + clic o clic con la rueda: pestaña nueva en segundo plano.
   Se guardan en localStorage para seguir donde lo dejaste. */
const TKEY = 'lab-tabs';
let tabs = [], cur = 0, pendingY = null, bar;
const saveTabs = () => { try { localStorage.setItem(TKEY, JSON.stringify({ tabs, cur })); } catch {} };
function renderTabs(){
  const { esc } = api;
  bar.innerHTML = tabs.map((t, i) => `<div class="tab k-${t.k || 'ref'}${i == cur ? ' on' : ''}" data-i="${i}"><button type="button" class="tab-go" title="${esc(t.t)}"${i == cur ? ' aria-current="page"' : ''}><i>${esc(t.b || '•')}</i><span>${esc(t.t)}</span></button><button type="button" class="tab-x" aria-label="Cerrar ${esc(t.t)}" title="Cerrar (clic con la rueda)">×</button></div>`).join('')
    + '<button type="button" class="tab-new" aria-label="Pestaña nueva" title="Pestaña nueva">+</button>';
  const on = bar.querySelector('.tab.on');
  if (on) { const r = on.getBoundingClientRect(), b = bar.getBoundingClientRect(); if (r.left < b.left || r.right > b.right) bar.scrollLeft += r.left - b.left - 40; }
}
const TABT = { chuleta: 'Chuleta de código', pines: 'Chuleta de pines', 'prj-pines': 'Pines de tus proyectos' };
/* Título, icono y tipo de pestaña para una vista */
function tabInfo(navId, title){
  const c = CH().find(c => c.id == navId);
  if (c) return { t: c.t, b: ICO.chuleta, k: 'ch' };
  const z = PZ().find(z => 'k-' + z.id == navId);
  if (z) return { t: kitRow(z)[0], b: ICO.kit, k: 'kit' };
  const a = document.querySelector(`#sbNav a[href="#${navId}"]`);
  const n = a && a.querySelector('.n') ? a.querySelector('.n').textContent : '';
  const k = /^l\d+$/.test(navId) ? 'les' : /^pr-|^proyectos$|^prj-pines$/.test(navId) ? 'prj' : document.querySelector(`section.mod#${CSS.escape(navId)}`) ? 'mod' : 'ref';
  const label = a && a.parentElement.id == 'sbNav' ? a.querySelector('.n + span').textContent : '';
  const b = k == 'mod' ? (title.match(/^Parte (\d+)/) || [, '§'])[1] : n || ICO[navId] || '•';
  return { t: TABT[navId] || label || title, b, k };
}
const labelFor = id => { const z = PZ().find(z => 'k-' + z.id == id); if (z) return kitRow(z)[0]; const a = document.querySelector(`#sbNav a[href="#${id}"]`); const c = CH().find(c => c.id == id); return c ? c.t : a ? a.querySelector('.n + span')?.textContent || 'Inicio' : 'Inicio'; };
function activate(i){
  if (i == cur) return;
  tabs[cur].y = scrollY;
  cur = i; pendingY = tabs[i].y || 0;
  renderTabs(); saveTabs();
  navigate(tabs[i].h);
}
function openTab(id, bg){
  const j = tabs.findIndex(t => t.h == id);
  if (j >= 0) { if (bg) flash(j); else activate(j); return; }
  tabs.splice(cur + 1, 0, { h: id, t: labelFor(id), b: '', y: 0 });
  if (bg) { renderTabs(); saveTabs(); flash(cur + 1); }
  else { tabs[cur].y = scrollY; cur++; pendingY = 0; renderTabs(); saveTabs(); navigate(id); }
}
function closeTab(i){
  if (tabs.length == 1) { tabs[0] = { h: 'inicio', t: 'Inicio', y: 0 }; pendingY = 0; renderTabs(); saveTabs(); navigate('inicio'); return; }
  tabs.splice(i, 1);
  if (i < cur) cur--;
  else if (i == cur) { cur = Math.min(i, tabs.length - 1); pendingY = tabs[cur].y || 0; navigate(tabs[cur].h); }
  renderTabs(); saveTabs();
}
function flash(i){
  const t = bar.querySelector(`.tab[data-i="${i}"]`);
  if (!t) return;
  t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash');
  t.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
function buildTabs(){
  bar = document.createElement('nav');
  bar.className = 'tabs'; bar.id = 'tabs'; bar.setAttribute('aria-label', 'Pestañas abiertas');
  document.body.prepend(bar);
  try { const s = JSON.parse(localStorage.getItem(TKEY)); if (s && s.tabs && s.tabs.length) { tabs = s.tabs; cur = Math.min(s.cur | 0, tabs.length - 1); } } catch {}
  const h = location.hash.slice(1);
  if (!tabs.length) tabs = [{ h: h || 'inicio', t: '', y: 0 }];
  else if (!h) { history.replaceState(null, '', '#' + tabs[cur].h); pendingY = tabs[cur].y || 0; }
  else if (tabs[cur].h != h) {                     /* se abrió con un enlace: va en su propia pestaña */
    const j = tabs.findIndex(t => t.h == h);
    if (j >= 0) cur = j; else { tabs.push({ h, t: '', y: 0 }); cur = tabs.length - 1; }
  } else pendingY = tabs[cur].y || 0;

  routed = (id, title, navId) => {
    Object.assign(tabs[cur], { h: id }, tabInfo(navId, title));
    const ch = CH().some(c => c.id == navId) && document.getElementById(navId);
    if (ch) { ch.classList.remove('hit'); void ch.offsetWidth; ch.classList.add('hit'); }
    renderTabs(); saveTabs();
    if (pendingY != null) { const y = pendingY; pendingY = null; requestAnimationFrame(() => scrollTo(0, y)); }
  };

  bar.addEventListener('click', e => {
    if (e.target.closest('.tab-new')) { tabs[cur].y = scrollY; tabs.splice(cur + 1, 0, { h: 'inicio', t: 'Inicio', y: 0 }); cur++; pendingY = 0; renderTabs(); saveTabs(); navigate('inicio'); return; }
    const t = e.target.closest('.tab'); if (!t) return;
    const i = +t.dataset.i;
    if (e.target.closest('.tab-x')) closeTab(i); else activate(i);
  });
  bar.addEventListener('mousedown', e => { if (e.button == 1 && e.target.closest('.tab')) e.preventDefault(); });
  bar.addEventListener('auxclick', e => { const t = e.target.closest('.tab'); if (e.button == 1 && t) { e.preventDefault(); closeTab(+t.dataset.i); } });
  /* La rueda del ratón mueve la barra en horizontal cuando hay muchas pestañas */
  bar.addEventListener('wheel', e => { if (bar.scrollWidth > bar.clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { bar.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });

  /* Enlaces internos: Ctrl/⌘ + clic, clic con la rueda o el "+" de la barra lateral */
  const target = e => { const a = e.target.closest('a[href^="#"]'); if (!a || a.closest('.tabs')) return null; const id = a.getAttribute('href').slice(1); return id ? [a, id] : null; };
  /* Un enlace del contenido abre pestaña nueva, salvo si su destino ya se ve en esta página (un salto dentro de ella) */
  const inPage = id => { const el = document.getElementById(id); return !!el && !el.matches('details.les,details.prj,details.refd') && el.getClientRects().length > 0; };
  document.addEventListener('click', e => {
    const t = target(e); if (!t) return;
    const [a, id] = t;
    if (e.target.closest('[data-nt]')) { e.preventDefault(); e.stopPropagation(); openTab(id, false); document.body.classList.remove('sb-open'); }
    else if (e.metaKey || e.ctrlKey) { e.preventDefault(); e.stopPropagation(); openTab(id, true); }
    else if (!a.closest('#sb,.pager,.crumb') && !inPage(id)) { e.preventDefault(); e.stopPropagation(); openTab(id, false); }
  }, true);
  document.addEventListener('auxclick', e => { if (e.button != 1) return; const t = target(e); if (t) { e.preventDefault(); openTab(t[1], true); } });

  let st; addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(() => { if (pendingY == null) { tabs[cur].y = scrollY; saveTabs(); } }, 200); }, { passive: true });
  addEventListener('pagehide', () => { if (pendingY == null) tabs[cur].y = scrollY; saveTabs(); });
  renderTabs();
}

/* ---------- Vistas: cada enlace muestra solo su parte ----------
   La vista sale del #hash de la URL, así que atrás/adelante del navegador funcionan. */
const navigate = id => { if (location.hash == '#' + id) route(id); else location.hash = id; };
function route(id){
  const { L, goTo, esc } = api;
  let el = id && document.getElementById(id);
  if (el && el.id == 'piezas') el = document.getElementById('kit');
  if (!el || !el.closest('[data-view]')) {        /* sin #, o un enlace viejo que ya no existe: a Inicio */
    if (id) history.replaceState(null, '', '#inicio');
    el = document.getElementById('inicio'); id = 'inicio';
  }
  const box = el.closest('[data-view]'), key = box.dataset.view;
  document.querySelectorAll('[data-view]').forEach(v => v.classList.toggle('v-on', v.dataset.view == key));
  document.querySelectorAll('.pager,.crumb').forEach(x => x.remove());
  document.querySelectorAll('.foc').forEach(x => x.classList.remove('foc'));
  document.querySelectorAll('section.mod').forEach(m => m.classList.remove('one'));
  const prj = document.getElementById('proyectos');
  prj.classList.remove('one', 'pins');
  const les = el.closest('details.les'), pj = el.closest('details.prj'), pz = el.closest('.pz');
  const crumb = (h, at) => at.insertAdjacentHTML('afterbegin', `<div class="crumb">${h}</div>`);
  const pager = (after, prev, next) => after.insertAdjacentHTML('afterend', `<nav class="pager" aria-label="Anterior y siguiente">${
    prev ? `<a class="prev" href="#${prev[0]}"><small>← Anterior</small>${esc(prev[1])}</a>` : ''}${
    next ? `<a class="next" href="#${next[0]}"><small>Siguiente →</small>${esc(next[1])}</a>` : ''}</nav>`);
  let top = el.id == key || el.id == 'inicio', navId = id, title = '';
  if (les) {
    box.classList.add('one'); les.classList.add('foc'); goTo(les.id, false);
    const i = L.findIndex(l => 'l' + l.n == les.id), l = L[i], prev = L[i - 1], next = L[i + 1];
    crumb(`<a href="#${box.id}">${esc(box.querySelector('h2').textContent)}</a> / Lección ${l.n}`, box.querySelector('.wrap'));
    pager(les, prev && ['l' + prev.n, `${prev.n}. ${prev.t}`], next && ['l' + next.n, `${next.n}. ${next.t}`]);
    top = el == les; navId = les.id; title = l.t;
  } else if (pj) {
    prj.classList.add('one'); filterProjects(''); pj.classList.add('foc'); pj.open = true;
    const ps = P(), i = ps.findIndex(p => 'pr-' + p.id == pj.id), prev = ps[i - 1], next = ps[i + 1];
    crumb(`<a href="#proyectos">Mis proyectos</a> / ${esc(ps[i].t)}`, prj.querySelector('.wrap'));
    pager(pj, prev && ['pr-' + prev.id, prev.t], next && ['pr-' + next.id, next.t]);
    top = el == pj; navId = pj.id; title = ps[i].t;
  } else if (pz) {
    const ps = PZ(), i = ps.findIndex(p => 'k-' + p.id == pz.id), prev = ps[i - 1], next = ps[i + 1];
    if (!pz.dataset.r) { pz.dataset.r = 1; pz.innerHTML = pieceBody(ps[i]); }
    pz.classList.add('foc');
    crumb(`<a href="#kit">Tu kit</a> / ${esc(kitRow(ps[i])[0])}`, box.querySelector('.wrap'));
    pager(pz, prev && ['k-' + prev.id, kitRow(prev)[0]], next && ['k-' + next.id, kitRow(next)[0]]);
    top = true; navId = pz.id; title = kitRow(ps[i])[0];
  } else if (el.closest('#prjPinsWrap')) {
    prj.classList.add('pins'); top = true; navId = 'prj-pines'; title = 'Pines de tus proyectos';
  } else {
    box.querySelectorAll('details.les[open],details.prj[open]').forEach(d => d.open = false);
    const rd = box.querySelector('details.refd');
    if (rd) { rd.open = true; title = rd.querySelector('h2').textContent; }
    else if (box.matches('section.mod')) title = box.querySelector('h2').textContent;
    else if (key == 'proyectos') title = 'Mis proyectos';
    if (!top) goTo(el.id, false);
  }
  if (top) scrollTo(0, 0); else el.scrollIntoView({ block: 'start' });
  document.title = (title ? title + ' · ' : '') + 'Laboratorio ESP32';
  highlight(pz ? 'kit' : navId, key);
  routed(id && document.getElementById(id) ? id : 'inicio', title || 'Inicio', navId);
}
function buildRouter(){
  const set = (key, els) => els.forEach(e => e && (e.dataset.view = key));
  set('inicio', [document.getElementById('inicio'), document.getElementById('como')]);
  document.querySelectorAll('section.mod').forEach(s => set(s.id, [s]));
  set('proyectos', [document.getElementById('proyectos')]);
  set('piezas', [document.getElementById('piezas')]);
  document.querySelectorAll('details.refd[id]').forEach(d => set(d.id, [d.closest('section')]));
  document.body.classList.add('routed');
  addEventListener('hashchange', () => route(location.hash.slice(1)));
  /* En las listas, el título de una lección o proyecto abre su vista; dentro de su vista no se pliega */
  document.addEventListener('click', e => {
    const s = e.target.closest('summary');
    if (!s || e.target.closest('a,button,input')) return;
    const d = s.parentElement;
    if (d.matches('details.les,details.prj')) { e.preventDefault(); if (!d.classList.contains('foc')) navigate(d.id); }
    else if (d.matches('details.refd')) e.preventDefault();
  });
  /* "Ir a mi siguiente lección" también cambia de vista */
  document.addEventListener('click', e => {
    if (!e.target.closest('#bNext')) return;
    e.stopPropagation();
    const l = api.L.find(l => { const d = document.getElementById('l' + l.n); return d && !d.classList.contains('ok'); });
    if (l) navigate('l' + l.n);
  }, true);
  route(location.hash.slice(1));
}

window.labReady = function(a){
  api = a;
  lessonT = n => (a.L.find(l => l.n == n) || {}).t || '';
  try { buildCheat(); } catch (e) { console.error('Chuleta:', e); }
  try { buildPieces(); } catch (e) { console.error('Piezas:', e); }
  try { buildProjects(); } catch (e) { console.error('Mis proyectos:', e); }
  try { buildSidebar(); } catch (e) { console.error('Barra lateral:', e); }
  try { buildSearch(); } catch (e) { console.error('Buscador:', e); }
  try { buildTabs(); } catch (e) { console.error('Pestañas:', e); }
  try { buildRouter(); } catch (e) { console.error('Vistas:', e); }
};
})();
