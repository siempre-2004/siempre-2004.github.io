'use strict';
(() => {
  const canvas = document.querySelector('.dj-current');
  const context = canvas?.getContext('2d');
  if (!context) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, last = 0, time = 0, visible = false;
  let paused = document.querySelector('#ambient')?.dataset.motion === 'paused';
  let width = 1, height = 1, pointer = null;
  function draw() {
    context.clearRect(0, 0, width, height);
    for (let row = 0; row < 15; row++) {
      const count = Math.max(28, Math.round(width / 7));
      for (let i = 0; i < count; i++) {
        const u = ((i + row * 0.31) / count + time * 0.013) % 1;
        const x = width * u;
        let y = height * (0.53 + 0.17 * Math.sin(7 * u - time * 0.25) +
          0.14 * Math.sin(12 * u + row * 0.09 + time * 0.3) +
          (row - 7) * (0.014 + 0.012 * Math.cos(9 * u)));
        if (pointer) {
          const distance = Math.hypot(x - pointer.x, y - pointer.y);
          y += Math.sign(y - pointer.y) * Math.max(0, 1 - distance / 90) ** 2 * 23;
        }
        context.globalAlpha = 0.32 + 0.57 * (0.5 + 0.5 * Math.sin(8 * u + row * 0.4));
        context.fillStyle = row % 4 === 0 ? '#f3c686' : '#88c4b4';
        context.beginPath();
        context.arc(x, y, row % 4 === 0 ? 1.35 : 0.95, 0, Math.PI * 2);
        context.fill();
      }
    }
  }
  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (now - last < 32) return;
    time += Math.min(now - last, 64) / 1000;
    last = now;
    draw();
  }
  function sync() {
    cancelAnimationFrame(frame);
    pointer = null;
    draw();
    if (visible && !paused && !reduced.matches && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  new ResizeObserver(() => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    draw();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(canvas);
  canvas.addEventListener('pointermove', event => {
    if (paused || reduced.matches || event.pointerType === 'touch') return;
    const bounds = canvas.getBoundingClientRect();
    pointer = {x: event.clientX - bounds.left, y: event.clientY - bounds.top};
  });
  canvas.addEventListener('pointerleave', () => { pointer = null; });
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  window.addEventListener('portfolio-motion', event => { paused = event.detail.paused; sync(); });
})();
