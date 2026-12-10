const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const core = fs.readFileSync(path.join(root, 'src/timing-core.js'), 'utf8');
const panel = fs.readFileSync(path.join(root, 'src/panel.jsx'), 'utf8');
if (panel.split('// @CORE@').length !== 2) throw new Error('Expected one core insertion point');
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist/MotionTimingLab.jsx'), panel.replace('// @CORE@', core));
fs.copyFileSync(path.join(root, 'src/timing-core.js'), path.join(root, 'docs/timing-core.js'));
const timing = require('../src/timing-core.js');
const lanes = timing.presets.map((preset, i) => {
  const y = 235 + i * 55;
  const x = 400 + 520 * timing.progress(preset.id, 0.5);
  return `<text x="65" y="${y + 5}" fill="${preset.color}" font-size="16">0${i + 1} / ${preset.name}</text><path d="M330 ${y}H1100" stroke="#2a374a"/><path d="M400 ${y - 9}v18 M920 ${y - 9}v18" stroke="#52617a"/><circle cx="${x}" cy="${y}" r="10" fill="${preset.color}"/>`;
}).join('\n');
fs.mkdirSync(path.join(root, 'assets'), { recursive: true });
fs.writeFileSync(path.join(root, 'assets/cover.svg'), `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-labelledby="title desc"><title id="title">Motion Timing Lab</title><desc id="desc">Six dots at the midpoint of six different timing curves, showing distinct positions across the same distance.</desc><rect width="1200" height="630" rx="16" fill="#101722"/><g font-family="Arial,Helvetica,sans-serif"><text x="65" y="62" fill="#9caabd" font-size="12" letter-spacing="3">ANAS ABUKRAYEM / INDEPENDENT MOTION STUDY 001</text><text x="65" y="130" fill="#f3f5f8" font-size="52" font-weight="700">Same distance.</text><text x="480" y="130" fill="#71dbcd" font-size="52" font-style="italic" font-family="Georgia,serif">Different intention.</text><text x="65" y="176" fill="#9caabd" font-size="16">Six curves. Editable timing. After Effects + browser.</text>${lanes}<path d="M65 570H1135" stroke="#2a374a"/><text x="65" y="605" fill="#9caabd" font-size="11" letter-spacing="2">MOTION TIMING LAB</text><text x="825" y="605" fill="#9caabd" font-size="11" letter-spacing="1">v0.1.0 / EXPERIMENTAL / MIT</text></g></svg>`);
console.log('Built self-contained JSX, browser core, and original SVG project cover.');
