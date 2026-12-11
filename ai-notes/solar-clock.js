'use strict';

(() => {
  const instrument = document.getElementById('solar-instrument');
  const plate = document.getElementById('pantheon-section');
  const slider = document.getElementById('sun-time');
  const clock = document.getElementById('sun-clock');
  const toggle = document.getElementById('sun-play');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const english = document.documentElement.lang === 'en';
  const label = (zh, en) => english ? en : zh;
  const morning = Number(slider.min);
  const evening = Number(slider.max);
  const duration = 24;
  let position = (Number(slider.value) - morning) / (evening - morning) * duration;
  let svg = null;
  let playing = !reduced.matches;
  let direction = 1;
  let visible = false;
  let frame = 0;
  let previousTime = null;
  let lastPaint = null;

  document.getElementById('sun-label').textContent = label('万神庙 · 模拟日照', 'Pantheon · solar study');
  plate.parentElement.setAttribute('aria-label', label(
    '万神庙穹顶剖面。阳光穿过圆形天窗，光斑随时刻沿地面移动。',
    'Section through the Pantheon. A shaft of light enters the oculus and moves across the floor as the hour changes.'
  ));
  slider.title = label('拖动时刻，观察地面上的光斑', 'Drag the time to move the patch of sunlight');
  slider.disabled = true;

  function paint() {
    svg.setCurrentTime(position);
    const minutes = morning + Math.round(position / duration * (evening - morning));
    const time = String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
    if (clock.textContent !== time || Number(slider.value) !== minutes) {
      clock.textContent = time;
      slider.value = minutes;
      slider.setAttribute('aria-valuetext', time);
    }
  }

  function tick(now) {
    frame = 0;
    if (previousTime !== null) {
      position += Math.min(now - previousTime, 100) * .001 * direction;
      if (position >= duration) { position = duration; direction = -1; }
      if (position <= 0) { position = 0; direction = 1; }
    }
    previousTime = now;
    if (lastPaint === null || now - lastPaint >= 40) {
      paint();
      lastPaint = now;
    }
    frame = requestAnimationFrame(tick);
  }

  function syncPlayback() {
    cancelAnimationFrame(frame);
    previousTime = lastPaint = null;
    const action = playing ? label('暂停日照演示', 'Pause sunlight') : label('播放日照演示', 'Play sunlight');
    toggle.setAttribute('aria-label', action);
    toggle.title = action;
    toggle.dataset.paused = String(!playing);
    if (svg && playing && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function connect() {
    const root = plate.contentDocument?.documentElement;
    if (root?.localName !== 'svg' || !root.setCurrentTime || root === svg) return;
    svg = root;
    svg.classList.add('manual-light');
    svg.pauseAnimations();
    slider.disabled = toggle.disabled = false;
    paint();
    syncPlayback();
  }

  slider.addEventListener('input', () => {
    if (!svg) return;
    playing = false;
    position = (Number(slider.value) - morning) / (evening - morning) * duration;
    direction = position === duration ? -1 : 1;
    paint();
    syncPlayback();
  });
  toggle.addEventListener('click', () => { playing = !playing; syncPlayback(); });
  reduced.addEventListener('change', () => {
    if (reduced.matches) playing = false;
    syncPlayback();
  });
  document.addEventListener('visibilitychange', syncPlayback);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    }).observe(instrument);
  } else {
    visible = true;
  }
  plate.addEventListener('load', connect);
  connect();
  syncPlayback();
})();
