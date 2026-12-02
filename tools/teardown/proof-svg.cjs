// Escribe una hoja SVG por pieza y estado (armado / explotado) para revisar el dibujo.
// node tools/teardown/proof-svg.cjs <carpeta-salida>
const fs = require('fs');
const path = require('path');
const {models} = require('./models.js');

const out = process.argv[2] || 'proof';
fs.mkdirSync(out, {recursive: true});
const css = `[data-line-role]{fill:none;stroke:#1c1c21;stroke-linecap:round;stroke-linejoin:round}
[data-line-role=outline]{stroke-width:.5}[data-line-role=edge]{stroke-width:.32}[data-line-role=detail]{stroke-width:.22}
[data-line-role=texture]{stroke-width:.16}[data-line-role=axis]{stroke-width:.2;stroke-dasharray:2 1}
[data-ink-fill]{fill:#1c1c21;stroke:none}text{font:3px Inter,sans-serif;letter-spacing:.06em}`;
for (const [id, model] of Object.entries(models)) {
  for (const [state, explosion] of [['armado', 0], ['explotado', 1]]) {
    const t0 = Date.now();
    const {markup} = model({explosion, fitExplosion: 1, isolated: null, annotate: explosion > 0});
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 297" width="1680" height="1188"><style>${css}</style><rect width="420" height="297" fill="#fff"/>${markup}</svg>`;
    fs.writeFileSync(path.join(out, `${id}-${state}.svg`), svg);
    console.log(id, state, (svg.length / 1024).toFixed(1) + 'KB', Date.now() - t0 + 'ms');
  }
}
