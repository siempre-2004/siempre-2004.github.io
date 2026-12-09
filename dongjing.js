'use strict';
(() => {
  const canvas = document.querySelector('.dj-current');
  const context = canvas?.getContext('2d');
  if (!context) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, last = 0, time = 0, visible = false;
  let paused = document.querySelector('#ambient')?.dataset.motion === 'paused';
  let width = 1, height = 1, pointer = null;
  const dragon = new Image();
  dragon.onload = draw;
  dragon.src = './assets/gallery/song-dragon.webp';
  function draw() {
    context.clearRect(0, 0, width, height);
    if (!dragon.naturalWidth) return;
    const size = Math.min(width * .97 / dragon.naturalWidth, height * .81 / dragon.naturalHeight);
    const span = dragon.naturalWidth * size, tall = dragon.naturalHeight * size;
    const left = (width-span)/2, top = (height-tall)/2;
    const slices = Math.max(32,Math.ceil(span/5));
    for (let i=0; i<slices; i++) {
      const u=i/slices, x=left+span*u;
      const sway = Math.sin(u*9-time*.9)*height*.035*(1-u*.62);
      const lift = pointer ? -height*.032*Math.exp(-Math.pow((x-pointer.x)/(width*.14),2)) : 0;
      const sourceX = Math.round(u*dragon.naturalWidth);
      const sourceEnd = Math.round((i+1)/slices*dragon.naturalWidth);
      context.globalAlpha = .34+.66*Math.min(1,u*7);
      context.drawImage(dragon,sourceX,0,sourceEnd-sourceX,dragon.naturalHeight,
        x,top+sway+lift,span/slices+.3,tall);
    }
    context.globalAlpha = 1;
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
