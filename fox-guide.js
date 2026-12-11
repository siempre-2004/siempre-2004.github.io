'use strict';

(() => {
  const trail = window.PortfolioFoxTrail;
  if (!trail?.length) return;

  const home = !document.body.hasAttribute('data-project');
  const slug = location.pathname.split('/').pop().replace(/\.html$/, '');
  const station = home ? -1 : trail.findIndex(stop => stop.slug === slug);
  if (!home && station < 0) return;

  const current = trail[station];
  const storageKey = 'portfolio-fox-walk-v1';
  function readTrail() {
    try { return JSON.parse(sessionStorage.getItem(storageKey)) || {}; }
    catch { return {}; }
  }
  function remember(record) {
    try { sessionStorage.setItem(storageKey, JSON.stringify(record)); } catch {}
  }
  let arrived, resume, destination;
  function pickUpTrail() {
    const record = readTrail();
    arrived = record.expected === (home ? 'home' : slug);
    resume = home && trail.find(stop => stop.slug === record.resume);
    destination = home ? resume || trail[0] : trail[station + 1];
    if (arrived) remember({resume: home ? null : destination?.slug || null});
  }
  pickUpTrail();

  const bubble = document.createElement('div');
  bubble.id = 'fox-speech';
  bubble.className = 'fox-speech';
  bubble.hidden = true;
  bubble.innerHTML = '<button class="fox-dismiss" type="button">×</button><p class="fox-line" id="fox-line" aria-live="polite" aria-atomic="true"></p><div class="fox-actions"><button class="fox-again" type="button"></button><button class="fox-pet" type="button"></button><a class="fox-follow"></a></div>';
  document.body.append(bubble);
  const line = bubble.querySelector('.fox-line');
  const actions = bubble.querySelector('.fox-actions');
  const again = bubble.querySelector('.fox-again');
  const pet = bubble.querySelector('.fox-pet');
  const follow = bubble.querySelector('.fox-follow');
  const dismiss = bubble.querySelector('.fox-dismiss');
  const lang = () => document.documentElement.lang.startsWith('en') ? 'en' : 'zh';
  const say = (zh, en) => lang() === 'en' ? en : zh;

  let trigger, state = 'idle', clue = 0, strokes = 0;
  let speech = 'greeting', leaveTimer = 0, arrivalTimer = 0, petTimer = 0, layoutFrame = 0;
  let restoringFocus = false;
  const legal = {
    idle: {notice:'listen', open:'talk'},
    listen: {open:'talk', close:'idle'},
    talk: {close:'idle'}
  };

  function words() {
    const language = lang();
    if (speech === 'pet') {
      const replies = [
        say('唔……再摸一下左耳朵？', 'Mmm. A little scratch behind my left ear?'),
        say('尾巴摇得太响了，差点把线索吓跑。', 'Oops. My tail thumped so loudly I nearly scared the clue away.'),
        say('好啦，这只爪子给你牵。', 'Here. You can hold this paw.')
      ];
      return replies[(strokes - 1) % replies.length];
    }
    if (home) {
      if (speech === 'greeting') {
        if (arrived && !resume) return say('绕了一圈，又见到北辰啦。我的爪印也绕回来了。', 'Back under Polaris! My pawprints made a whole loop.');
        if (resume) return say('你回来啦！上回那串爪印还在。', 'You’re back! Our pawprints are still here.');
        return say('咦，你听得见我踩石头的声音？点点我，我带路。', 'Oh! You heard my paws on the stone? Tap me and I’ll lead the way.');
      }
      if (resume) return clue % 2 === 0
        ? say('尾巴借你当路标。接着逛' + destination.name.zh + '吧。', 'Follow my tail. We can pick up at ' + destination.name.en + '.')
        : destination.arrival[language];
      return [
        say('走廊的灯底下有一封信。我用爪子按住了，快跟来。', 'There’s a letter in a pool of light. I’ve got a paw on it. Come see.'),
        say('我先去闻闻抽屉。你帮我读信上的数字，好不好？', 'I’ll sniff the drawers. Will you read me the numbers on the letter?')
      ][clue % 2];
    }
    if (speech === 'greeting') return current.arrival[language];
    const clues = [...current.clues[language], current.next[language]];
    return clues[clue % clues.length];
  }

  function localize() {
    if (!trigger) return;
    trigger.setAttribute('aria-label', home ? say('和小狐狸聊聊', 'Talk to the little fox') : say('小狐狸的线索', 'Fox clue'));
    trigger.setAttribute('aria-controls', bubble.id);
    dismiss.setAttribute('aria-label', say('收起狐狸的悄悄话', 'Close the fox’s message'));
    again.textContent = say('再闻闻', 'Another clue');
    pet.textContent = say('摸摸头', 'Pet the fox');
    const invitations = {
      'echoes-of-silence': ['跟去走廊', 'Find the letter'],
      'limbo': ['去找套娃', 'Find the doll'],
      'arcade': ['去拉钓竿', 'Try the rod'],
      'ai-prairie': ['跟上羊群', 'Follow the sheep'],
      'skytiles': ['追着镜头走', 'Follow the camera'],
      'four-kingdoms': ['去找港口', 'Find the harbour'],
      'mini-games': ['去试试碰撞', 'Test a collision'],
      'mesh-editing': ['去拉拉网格', 'Bend the mesh']
    };
    const invitation = invitations[destination?.slug] || ['一起回首页','Back home together'];
    follow.textContent = say(...invitation) + ' →';
    follow.setAttribute('aria-label', destination
      ? say('跟小狐狸去' + destination.name.zh, 'Follow the fox to ' + destination.name.en)
      : say('跟小狐狸返回作品集首页', 'Follow the fox home'));
    follow.title = destination?.name[lang()] || say('作品集首页', 'Portfolio home');
    follow.href = destination
      ? (home ? './projects/' : './') + destination.slug + '.html'
      : '../index.html#fox-trailhead';
    if (state !== 'idle') line.textContent = words();
  }

  function position() {
    layoutFrame = 0;
    if (state === 'idle' || !trigger?.isConnected) return;
    const rect = trigger.getBoundingClientRect();
    const height = document.documentElement.clientHeight, width = document.documentElement.clientWidth;
    if (rect.bottom <= 0 || rect.top >= height) { transition('close'); return; }
    const gap = 8, inset = 9;
    const {width: w, height: h} = bubble.getBoundingClientRect();
    const middle = rect.left + rect.width / 2;
    const x = Math.max(inset, Math.min(middle - w / 2, width - w - inset));
    const above = rect.top - gap >= h + inset;
    const top = above ? rect.top - gap - h : Math.min(rect.bottom + gap, height - h - inset);
    bubble.dataset.side = above ? 'above' : 'below';
    bubble.style.left = Math.round(x) + 'px';
    bubble.style.top = Math.round(Math.max(inset, top)) + 'px';
    bubble.style.setProperty('--fox-pointer', Math.max(15, Math.min(w - 15, middle - x)) + 'px');
  }
  function schedulePosition() {
    if (state !== 'idle' && !layoutFrame) layoutFrame = requestAnimationFrame(position);
  }

  function transition(event) {
    const next = legal[state][event];
    if (!next || !trigger) return;
    clearTimeout(leaveTimer);
    clearTimeout(arrivalTimer);
    state = next;
    trigger.dataset.foxState = state;
    trigger.setAttribute('aria-expanded', String(state === 'talk'));
    if (state !== 'idle') trigger.setAttribute('aria-describedby',line.id);
    else trigger.removeAttribute('aria-describedby');
    bubble.hidden = state === 'idle';
    bubble.dataset.state = state;
    dismiss.hidden = actions.hidden = state !== 'talk';
    if (state === 'idle') {
      delete trigger.dataset.foxMood;
      return;
    }
    speech = state === 'listen' ? 'greeting' : 'clue';
    localize();
    position();
  }
  function readNext() {
    speech = 'clue';
    clue++;
    line.textContent = words();
    schedulePosition();
  }
  function closeAndFocus() {
    transition('close');
    restoringFocus = true;
    trigger.focus({preventScroll:true});
    restoringFocus = false;
  }
  function listen() {
    clearTimeout(leaveTimer);
    if (!restoringFocus) transition('notice');
  }
  function leave() {
    clearTimeout(leaveTimer);
    if (state === 'listen') leaveTimer = setTimeout(() => transition('close'), 300);
  }

  function mount() {
    const button = home ? document.querySelector('.fox-rule [data-fox-trigger]') : window.mountFoxPerch?.();
    if (!button) return;
    if (button !== trigger) {
      if (trigger) transition('close');
      trigger = button;
      trigger.dataset.foxState = 'idle';
      trigger.setAttribute('aria-expanded', 'false');
      trigger.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') listen(); });
      trigger.addEventListener('pointerleave', leave);
      trigger.addEventListener('focus', listen);
      trigger.addEventListener('blur', e => { if (state === 'listen' && !bubble.contains(e.relatedTarget)) leave(); });
      trigger.addEventListener('click', e => {
        if (state === 'talk') readNext();
        else transition('open');
        if (e.detail === 0) again.focus({preventScroll:true});
      });
    }
    localize();
    schedulePosition();
  }
  again.addEventListener('click', readNext);
  pet.addEventListener('click', () => {
    speech = 'pet';
    strokes++;
    line.textContent = words();
    trigger.dataset.foxMood = strokes % 2 ? 'nuzzle' : 'wag';
    clearTimeout(petTimer);
    petTimer = setTimeout(() => { if (trigger) delete trigger.dataset.foxMood; }, 950);
    schedulePosition();
  });
  follow.addEventListener('click', () => {
    remember({expected: destination?.slug || 'home', resume: destination?.slug || null});
  });
  dismiss.addEventListener('click', closeAndFocus);
  bubble.addEventListener('pointerenter', () => clearTimeout(leaveTimer));
  bubble.addEventListener('pointerleave', leave);
  function outside(e) {
    if (state !== 'idle' && !trigger.contains(e.target) && !bubble.contains(e.target)) transition('close');
  }
  document.addEventListener('pointerdown', outside);
  document.addEventListener('focusin', outside);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && state !== 'idle') {
      if (bubble.contains(document.activeElement) || document.activeElement === trigger) closeAndFocus();
      else transition('close');
    }
  });
  window.addEventListener('scroll', schedulePosition, {passive:true});
  window.addEventListener('resize', schedulePosition);
  window.addEventListener('pagehide', () => transition('close'));
  window.addEventListener('pageshow',e=>{if(e.persisted){pickUpTrail();mount();}});
  new MutationObserver(mount).observe(document.documentElement,{attributes:true, attributeFilter:['lang']});
  mount();
  if (arrived && trigger) {
    listen();
    arrivalTimer = setTimeout(() => {if(state==='listen')transition('close');}, 4800);
  }
})();
