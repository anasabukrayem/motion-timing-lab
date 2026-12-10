/* Shared equations live in timing-core.js; the DOM is a presentation layer. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const inputs = ['duration', 'travel', 'stagger', 'fps'];
  const rows = [];
  let config, frame = 0, running = false, origin = null;
  MotionTiming.presets.forEach((preset, index) => {
    const lane = document.createElement('div');
    lane.className = 'lane';
    const description = document.createElement('div');
    const strong = document.createElement('strong');
    strong.textContent = '0' + (index + 1) + '  ' + preset.name;
    strong.style.color = preset.color;
    const note = document.createElement('small');
    note.textContent = preset.note;
    description.append(strong, note);
    const stage = document.createElement('div');
    stage.className = 'stage'; stage.setAttribute('aria-hidden', 'true');
    const track = document.createElement('span'); track.className = 'track';
    const start = document.createElement('span'); start.className = 'tick'; start.style.left = '10%';
    const target = document.createElement('span'); target.className = 'tick';
    const dot = document.createElement('span'); dot.className = 'dot'; dot.style.background = preset.color;
    stage.append(track, start, target, dot);
    const ns = 'http://www.w3.org/2000/svg';
    const graph = document.createElementNS(ns, 'svg'); graph.classList.add('curve');
    graph.setAttribute('viewBox', '0 0 90 44'); graph.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(ns, 'path');
    let d = '';
    for (let i = 0; i <= 60; i++) d += (i ? ' L' : 'M') + (5 + i / 60 * 80) + ' ' + (36 - MotionTiming.progress(preset.id, i / 60) * 28);
    path.setAttribute('d', d); path.setAttribute('stroke', preset.color); graph.append(path);
    lane.append(description, stage, graph); $('lanes').append(lane);
    rows.push({ dot, target, id: preset.id });
  });
  function limit() { return MotionTiming.endFrame(config) + config.fps; }
  function draw() {
    rows.forEach((row, i) => {
      const distance = config.travel / 640 * 80;
      row.dot.style.left = (10 + distance * MotionTiming.sample(row.id, frame, i, config)) + '%';
      row.target.style.left = (10 + distance) + '%';
    });
    $('frame').value = Math.floor(frame);
    $('clock').textContent = 'FRAME ' + String(Math.floor(frame)).padStart(3, '0');
    $('time-label').textContent = (frame / config.fps).toFixed(2) + ' s';
  }
  function setRunning(value) {
    running = value; origin = null;
    $('play').textContent = running ? 'Pause' : 'Play';
    $('play').setAttribute('aria-pressed', String(running));
  }
  function readConfig() {
    config = MotionTiming.settings(Object.fromEntries(inputs.map(id => [id, $(id).value])));
    $('duration-value').textContent = config.duration + ' frames';
    $('travel-value').textContent = config.travel + ' px';
    $('stagger-value').textContent = config.stagger + ' frames';
    $('frame').max = limit(); frame = 0; origin = null; draw();
  }
  $('play').addEventListener('click', () => setRunning(!running));
  $('restart').addEventListener('click', () => { frame = 0; origin = null; draw(); });
  $('frame').addEventListener('input', () => { setRunning(false); frame = Number($('frame').value); draw(); });
  inputs.forEach(id => $(id).addEventListener('input', readConfig));
  document.addEventListener('visibilitychange', () => { if (document.hidden) setRunning(false); });
  function tick(now) {
    if (running) {
      if (origin === null) origin = now - frame / config.fps * 1000;
      // Quantize to composition frames so frame-rate changes are visible.
      frame = Math.floor((now - origin) / 1000 * config.fps) % (limit() + 1);
      draw();
    }
    requestAnimationFrame(tick);
  }
  readConfig(); requestAnimationFrame(tick);
  // Starts paused for accessibility, including reduced-motion users.
}());
