'use strict';
// Bianjing street study based on the in-game views in The Dream of Dongjing.
(() => {
  const link = document.querySelector('.dj-scroll');
  const frame = link?.querySelector('.dj-scroll-window');
  const image = frame?.querySelector('img');
  if (!image) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = document.querySelector('#ambient')?.dataset.motion === 'paused';
  let visible = false, request = 0, last = 0, resume = 0;
  let center = .5, direction = -1, span = 1, half = 0;
  let drag = null, moved = false;
  const paint = value => {
    center = Math.max(half, Math.min(1 - half, value));
    image.style.transform = 'translate3d(' + (-100 * center) + '%,0,0)';
  };
  function resize() {
    span = Math.max(1, image.getBoundingClientRect().width);
    half = Math.min(.5, frame.getBoundingClientRect().width / (2 * span));
    paint(center);
  }
  function advance(now) {
    const dt = Math.min(64, now - last) / 1000;
    last = now;
    if (now > resume) {
      if (center <= half) direction = 1;
      else if (center >= 1 - half) direction = -1;
      paint(center + direction * dt * .0024);
    }
    request = requestAnimationFrame(advance);
  }
  function sync() {
    cancelAnimationFrame(request);
    if (paused || reduced.matches || !visible || document.hidden || drag) return;
    last = performance.now();
    request = requestAnimationFrame(advance);
  }
  new ResizeObserver(resize).observe(frame);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(frame);
  image.addEventListener('load', resize);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  window.addEventListener('portfolio-motion', e => { paused = e.detail.paused; sync(); });
  link.addEventListener('dragstart', e => e.preventDefault());
  link.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    moved = false;
    if (!frame.contains(e.target)) return;
    drag = {id:e.pointerId, x:e.clientX, start:center};
    frame.setPointerCapture(e.pointerId);
    sync();
  });
  frame.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    const delta = e.clientX - drag.x;
    if (!moved && Math.abs(delta) < 6) return;
    moved = true;
    frame.classList.add('is-dragging');
    paint(drag.start - delta / span);
  });
  function release(e) {
    if (drag?.id !== e.pointerId) return;
    drag = null;
    frame.classList.remove('is-dragging');
    if (moved) resume = performance.now() + 5000;
    sync();
  }
  for (const name of ['pointerup','pointercancel','lostpointercapture']) frame.addEventListener(name,release);
  link.addEventListener('click', e => {
    if (moved && e.detail > 0) e.preventDefault();
    moved = false;
  });
  link.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight'].includes(e.key) || e.altKey || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    paint(center + (e.key === 'ArrowRight' ? 1 : -1) * half * .6);
    resume = performance.now() + 5000;
  });
  resize();
})();
