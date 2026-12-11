(() => {
  // Keep the same fox, including the four individually drawn legs, as the home page.
  const art = `<svg viewBox="0 0 106 63" focusable="false" aria-hidden="true">
          <g class="fox-form" stroke="#663e31" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
            <g class="fox-tail"><path d="M48 40C34 17 16 37 4 16c-3 23 11 42 38 34Z" fill="#c66c3a"></path><path d="M4 16c4 7 10 9 17 10l-4 4 5 1-4 5 5 2C12 36 5 29 4 16Z" fill="#fff2d5" stroke="none"></path></g>
            <path data-leg="0.52" d="M46 43q4 5 3 9l-2 7h4l4-8-2-8" fill="#80523c"></path><path data-leg="0.77" d="M69 42l3 10-1 6h4l3-7-3-10" fill="#80523c"></path>
            <path d="M37 42q6-15 22-13l14 2 4 15-16 5-20-1q-7-1-4-8Z" fill="#d98146"></path>
            <path data-leg="0" d="M44 43q3 6 1 10l-4 6q-1 2 4 1l6-7 2-10" fill="#bb734b"></path><path data-leg="0.25" d="M67 43l1 10-3 5q-1 2 4 2l5-7-1-11" fill="#c77b4d"></path>
            <g class="fox-head"><path d="m66 18-2-15 14 10q4-1 8 1L96 4l-2 18q5 5 6 9l4 2-9 7-11 5-10-1-11-11q-2-8 3-15Z" fill="#e18b4b"></path>
            <path d="m68 10 1 8 5-3zm22 7 3-7-6 6z" fill="#815341" stroke="none"></path>
            <path d="M66 29q8 4 13 2l4 6q9-1 17-5l3 2-10 8-11 3-10-5Z" fill="#fff0d1" stroke="none"></path>
            <circle cx="91" cy="26" r="2.1" fill="#352d29" stroke="none"></circle><path d="m99 31 5 1-3 4Z" fill="#352d29"></path></g>
          </g>
        </svg>`;

  const css = `
    .case-header > .project-fox {
      display: inline-flex;
      align-items: center;
      flex: 0 0 auto;
      gap: .5rem;
      min-height: 44px;
      color: var(--ink);
      font: 500 .74rem/1.4 var(--sans);
      background: transparent;
      border: 0;
      border-radius: .25rem;
      padding: .1rem .4rem;
      cursor: pointer;
      white-space: nowrap;
      touch-action: manipulation;
    }
    .project-fox svg { display: block; width: 3.5rem; height: auto; overflow: visible; }
    .project-fox-label {
      padding-block: .12rem;
      border-bottom: 1px dotted var(--muted);
    }
    .project-fox:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
    .project-fox .fox-head, .project-fox .fox-tail {
      transition: transform .34s cubic-bezier(.2,.65,.32,1);
      transform-box: fill-box;
    }
    .project-fox .fox-head { transform-origin: 29% 86%; }
    .project-fox .fox-tail { transform-origin: 91% 76%; }
    .project-fox:is(:focus-visible,[data-fox-state="listen"]) .fox-head { transform: rotate(-8deg); }
    .project-fox:is(:focus-visible,[data-fox-state="listen"]) .fox-tail { transform: rotate(8deg); }
    .project-fox[data-fox-state="listen"] .fox-head path:first-child,
    .project-fox[data-fox-state="talk"] .fox-head path:first-child {
      animation: project-fox-ears .52s ease-out;
    }
    .project-fox[data-fox-state="talk"] .fox-head {
      animation: project-fox-nod .84s ease-in-out;
      transform: rotate(-3deg);
    }
    .project-fox[data-fox-state="talk"] .fox-tail {
      animation: project-fox-tail .95s ease-in-out;
      transform: rotate(5deg);
    }
    @keyframes project-fox-nod {
      0%, 100% { transform: rotate(-3deg); }
      30% { transform: rotate(4deg); }
      60% { transform: rotate(-5deg); }
    }
    @keyframes project-fox-tail {
      0%, 100% { transform: rotate(5deg); }
      35% { transform: rotate(13deg); }
      70% { transform: rotate(2deg); }
    }
    @keyframes project-fox-ears {
      45% { d: path('m66 18 -4-14 16 9 q4-1 8 1 L95 2 l-1 20 q5 5 6 9 l4 2 -9 7 -11 5 -10-1 -11-11 q-2-8 3-15Z'); }
    }
    @media (hover: hover) {
      .project-fox:hover .fox-head { transform: rotate(-6deg); }
      .project-fox:hover .fox-tail { transform: rotate(7deg); }
      .project-fox:hover .project-fox-label { border-bottom-style: solid; }
    }
    @media (max-width: 760px) {
      .case-header.has-project-fox {
        display: grid;
        grid-template-columns: auto minmax(0,1fr);
        grid-template-areas: "brand nav" "fox fox";
        gap: 0 .5rem;
        padding-block: .8rem .15rem;
      }
      .case-header.has-project-fox > .brand { grid-area: brand; }
      .case-header.has-project-fox > nav { grid-area: nav; justify-self: end; }
      .case-header > .project-fox { grid-area: fox; justify-self: end; padding-inline: .2rem; }
      .project-fox svg { width: 2.85rem; }
    }
    @media (prefers-reduced-motion: reduce) {
      .project-fox .fox-head, .project-fox .fox-tail, .project-fox .fox-head path {
        animation: none !important;
        transition: none !important;
      }
    }`;

  let button;

  window.mountFoxPerch = function mountFoxPerch() {
    const header = document.querySelector('body[data-project] #case-app .case-header');
    if (!header) return null;

    if (!button) {
      const style = document.createElement('style');
      style.textContent = css;
      document.head.append(style);
      button = document.createElement('button');
      button.type = 'button';
      button.className = 'project-fox';
      button.dataset.foxTrigger = '';
      button.dataset.foxState = 'idle';
      button.setAttribute('aria-expanded', 'false');
      button.innerHTML = art + '<span class="project-fox-label"></span>';
    }

    const label = document.documentElement.lang.toLowerCase().startsWith('en') ? 'Fox clue' : '小狐狸的线索';
    button.querySelector('.project-fox-label').textContent = label;
    button.setAttribute('aria-label', label);
    header.classList.add('has-project-fox');
    if (button.parentElement !== header) header.insertBefore(button, header.querySelector('nav'));
    return button;
  };
})();
