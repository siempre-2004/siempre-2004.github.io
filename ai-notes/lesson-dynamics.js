'use strict';
(() => {
  const byId = id => document.getElementById(id);
  const english = document.documentElement.lang === 'en';
  const words = (zh, en) => english ? en : zh;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const player = byId('concept-player');
  const steps = byId('concept-steps');
  const notes = byId('walkthrough');
  const experiment = player.closest('.experiment');
  const previewed = new Set();
  let lesson, rows = [], openRow = 0, allOpen = false, lastStage = -1;
  let readTimer = 0, previewTimer = 0, previewObserver;
  let readButton, allButton, reviewing = false;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function button(className, text) {
    const node = element('button', className, text);
    node.type = 'button';
    return node;
  }

  function stopReading() {
    clearTimeout(readTimer);
    readTimer = 0;
    if (readButton) readButton.textContent = words('逐步播放', 'Play steps');
  }

  function setRow(index, showAll = false) {
    openRow = index;
    allOpen = showAll;
    rows.forEach(({ item, heading, body }, i) => {
      item.classList.toggle('is-current', !showAll && i === index);
      heading.setAttribute('aria-expanded', String(showAll || i === index));
      body.hidden = !(showAll || i === index);
    });
    allButton.textContent = showAll ? words('逐步阅读', 'One step at a time') : words('展开全文', 'Read all');
    allButton.setAttribute('aria-pressed', String(showAll));
  }

  function reserveForReader() {
    reviewing = true;
    cancelPreview(true);
    lesson.pause();
  }

  function readStep(index) {
    setRow(index);
    if (!lesson.note) lesson.seek(index);
  }

  function scheduleNext() {
    readButton.textContent = words('暂停讲解', 'Pause steps');
    const text = rows[openRow].body.textContent;
    const duration = english ? text.trim().split(/\s+/).length * 310 : text.length * 150;
    readTimer = setTimeout(() => {
      readTimer = 0;
      if (openRow >= rows.length - 1) { stopReading(); return; }
      readStep(openRow + 1);
      scheduleNext();
    }, Math.max(3800, Math.min(14000, duration)));
  }

  function buildNotes() {
    // The written exercise sometimes uses different numbers from the illustrated
    // example. Keep it independent; only the figure recap seeks the actual figure.
    let examples = lesson.note?.steps;
    if (!examples) {
      const prior = {};
      examples = lesson.plan.map(stage => {
        const changed = [];
        for (const [key, value] of Object.entries(stage.values)) {
          const control = lesson.controls.find(control => control.id === key);
          if (control && key !== 'flat' && prior[key] !== value) {
            changed.push(control.title + ' = ' + (control.options?.[value] ?? value));
          }
          prior[key] = value;
        }
        return [stage.title, stage.caption, changed.join('   ·   ')];
      });
    }
    const quiz = notes.querySelector('.mini-check');
    notes.replaceChildren();
    notes.hidden = false;
    const head = element('div', 'worked-head');
    const title = element('h3', '', lesson.note ? words('跟着算一遍', 'Work through an example') : words('复盘这次演示', 'Trace the example'));
    const actions = element('div', 'worked-actions');
    readButton = button('worked-play', words('逐步播放','Play steps'));
    readButton.hidden = reduced.matches;
    allButton = button('worked-all');
    readButton.addEventListener('click', () => {
      if (readTimer) { stopReading(); return; }
      reserveForReader();
      const index = openRow < 0 || openRow === rows.length - 1 || allOpen ? 0 : openRow;
      readStep(index);
      scheduleNext();
    });
    allButton.addEventListener('click', () => {
      stopReading();
      reserveForReader();
      setRow(Math.max(0, openRow), !allOpen);
    });
    actions.append(readButton, allButton);
    head.append(title, actions);
    const list = element('ol', 'steps worked-steps');
    rows = examples.map(([label, explanation, equation], i) => {
      const item = element('li');
      const number = element('span', 'worked-index', String(i + 1).padStart(2, '0'));
      number.setAttribute('aria-hidden','true');
      const panel = element('div');
      const h = element('h4');
      const heading = button('worked-step-button', label);
      const body = element('div', 'worked-body');
      body.id = 'worked-body-' + i;
      heading.setAttribute('aria-controls', body.id);
      body.append(element('p', '', explanation));
      if (equation) body.append(element('code', '', equation));
      heading.addEventListener('click', () => {
        stopReading();
        reserveForReader();
        if (!allOpen && i === openRow) setRow(-1);
        else readStep(i);
      });
      h.append(heading);
      panel.append(h, body);
      item.append(number, panel);
      list.append(item);
      return { item, heading, body };
    });
    notes.append(head, list);
    if (quiz) notes.append(quiz);
    setRow(0);
  }

  function cancelPreview(remember = false) {
    clearTimeout(previewTimer);
    previewTimer = 0;
    if (remember && lesson) previewed.add(lesson.id);
  }

  function offerPreview() {
    previewObserver?.disconnect();
    cancelPreview();
    if (reduced.matches || previewed.has(lesson.id) || !window.IntersectionObserver) return;
    previewObserver = new IntersectionObserver(([entry]) => {
      cancelPreview();
      if (entry.intersectionRatio < .6 || document.hidden) return;
      previewTimer = setTimeout(() => {
        if (reduced.matches || document.hidden || previewed.has(lesson.id)) return;
        previewed.add(lesson.id);
        previewObserver.disconnect();
        lesson.play();
      }, 700);
    }, {threshold: [0, .6, 1]});
    previewObserver.observe(player);
  }

  function frame(index, progress) {
    if (!lesson) return;
    if (index !== lastStage) {
      lastStage = index;
      if (index >= 0 && !reduced.matches) {
        byId('concept-caption').animate?.(
          [{ opacity: .45, transform: 'translateY(3px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 270, easing: 'ease-out' });
      }
      if (index >= 0 && !lesson.note && !reviewing) setRow(index);
    }
    if (index >= 0) steps.children[index]?.style.setProperty('--lesson-progress', String(progress));
  }

  window.lessonDynamics = {
    chapter(nextLesson) {
      stopReading();
      lesson = nextLesson;
      reviewing = false;
      lastStage = -1;
      buildNotes();
      offerPreview();
    },
    frame
  };

  function useExperiment() {
    cancelPreview(true);
    stopReading();
    reviewing = false;
  }
  for (const event of ['pointerdown', 'keydown', 'input','click']) {
    experiment.addEventListener(event, useExperiment, true);
  }
  if (window.IntersectionObserver) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) lesson?.pause();
    }).observe(experiment);
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stopReading();
    }).observe(notes);
  }
  reduced.addEventListener('change', () => {
    stopReading();
    if (readButton) readButton.hidden = reduced.matches;
    if (lesson) offerPreview();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelPreview(); stopReading(); }
    else if (lesson) offerPreview();
  });
})();
