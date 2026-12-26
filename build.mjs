import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(here, 'src');
const outputs = [path.join(here, 'index.html')];
const deliverableDir = path.resolve(here, '../../deliverables');
if (fs.existsSync(deliverableDir)) outputs.push(path.join(deliverableDir, 'Hearth_and_Hollow.html'));
const order = ['data.js', 'art.js', 'chars.js', 'audio.js', 'world.js', 'engine.js', 'ui.js', 'boot.js'];
const css = fs.readFileSync(path.join(src, 'styles.css'), 'utf8');
let js = '';
for (const file of order) {
  js += `\n// ===== ${file} =====\n` + fs.readFileSync(path.join(src, file), 'utf8') + '\n';
}
// Wrap in one strict-ish function scope so helper names stay private and hoisted.
const wrapped = `(() => {\n'use strict';\n${js}\n})();\n`;
let html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
html = html.replace('/* __STYLES__ */', css).replace('/* __SCRIPTS__ */', wrapped);
for (const out of outputs) {
  fs.writeFileSync(out, html, 'utf8');
  console.log(`Built ${out}`);
}
console.log(`Size: ${(Buffer.byteLength(html, 'utf8') / 1024).toFixed(1)} KB`);
