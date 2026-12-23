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
  dragon.src = './assets/gallery/jade-river-dragon.webp';

  // Positions in the scroll artwork. Lights pick out the ridge, river and antlers.
  const lights = [[192,363],[389,360],[473,315],[630,421],[864,325],
    [929,283],[1011,357],[1270,436],[1411,308],[1477,252],
    [1574,364],[1745,314],[1832,239],[1979,331]];
  let gleam = 0;
  function draw() {
    context.clearRect(0, 0, width, height);
    if (!dragon.naturalWidth || !width || !height) return;
    // The painted part of the transparent scroll occupies rows 221–481.
    // Move the artwork as one layer so the brush lines remain continuous.
    const scale = Math.min(width * .985 / 2172, height * .77 / 261);
    const x = (width - 2172*scale)/2 + Math.sin(time*.48)*width*.004;
    const y = height*.445 - 351*scale + Math.sin(time*.78)*height*.022;
    context.save();
    context.translate(x,y);
    context.scale(scale,scale);
    context.drawImage(dragon,0,0);
    const u = pointer ? (pointer.x-x)/scale : -800;
    gleam += ((pointer?1:0)-gleam)*.16;
    if (gleam>.01 && pointer) {
      const sun = context.createRadialGradient(u,352,1,u,352,270);
      sun.addColorStop(0,'rgba(255,234,169,'+(.26*gleam)+')');
      sun.addColorStop(1,'rgba(255,234,169,0)');
      context.globalCompositeOperation='source-atop';
      context.fillStyle=sun;
      context.fillRect(u-270,200,540,300);
      context.globalCompositeOperation='source-over';
    }
    context.fillStyle='#fff1be';
    lights.forEach(([px,py],i)=>{
      const phase=time*.95-i*.78;
      const strength=Math.pow(Math.max(0,Math.cos(phase)),5);
      const flare=Math.max(strength,Math.max(0,1-Math.abs(px-u)/180));
      if(flare<.04)return;
      const size=Math.max(7,3.1/scale)*flare;
      const cy=py-3+Math.sin(time*1.15+i)*4;
      context.globalAlpha=.85*flare;
      context.beginPath();
      context.moveTo(px,cy-size);
      context.quadraticCurveTo(px,cy,px+size,cy);
      context.quadraticCurveTo(px,cy,px,cy+size);
      context.quadraticCurveTo(px,cy,px-size,cy);
      context.quadraticCurveTo(px,cy,px,cy-size);
      context.fill();
    });
    context.restore();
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
    if (!visible || paused || reduced.matches || event.pointerType === 'touch') return;
    const bounds = canvas.getBoundingClientRect();
    pointer = {x: event.clientX - bounds.left, y: event.clientY - bounds.top};
  });
  canvas.addEventListener('pointerleave', () => { pointer = null; });
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  window.addEventListener('portfolio-motion', event => { paused = event.detail.paused; sync(); });
})();
