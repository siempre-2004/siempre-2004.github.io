(() => {
  function view(canvas, en) {
    const c = canvas.getContext('2d');
    const {sky, turret, round, dot, glow} = SentinelArt.painter(c);
    const names = en ? ['Pulse','Rapid fire','Twin barrels','Piercing twins'] : ['脉冲炮','速射炮','双管炮','双管穿透'];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    function label(text,x,y,size,color,align='left',font='system-ui',weight=500) {
      c.font=weight+' '+size+'px '+font;
      c.fillStyle=color; c.textAlign=align;
      c.fillText(text,x,y);
    }
    function enemy(f,t) {
      const {x,y,color}=f;
      glow(x,y,52,color+'71');
      c.save(); c.translate(x,y); c.rotate(f.a+Math.PI);
      c.shadowColor=color; c.shadowBlur=11;
      if(f.kind===3) {
        c.fillStyle='#c2873f'; c.beginPath();
        c.moveTo(19,0);c.lineTo(-10,11);c.lineTo(-14,-8);c.fill();
        c.fillStyle='#ffe898';c.beginPath();c.moveTo(19,0);c.lineTo(-13,1);c.lineTo(-14,-8);c.fill();
        dot(-12,0,7,'#f56630');c.shadowBlur=0;
        for(let k=0;k<16;k++){
          const age=(t*1.9+k*.618)%1;
          dot(-15-age*36,Math.sin(k*29+age*3)*(5+age*8),2.6*(1-age),'#ffc660');
        }
      } else {
        dot(0,0,12,color); c.strokeStyle='#80edf9';c.lineWidth=1.5;
        c.beginPath();c.arc(0,0,18,2.58,3.71);c.stroke();c.shadowBlur=0;
        for(let i=0;i<7;i++) dot(-22-i*4,Math.sin(t*3+i*.4)*3,1.6-i*.17,'#fefad9aa');
      }
      c.restore();
    }
    function hud(game,paused) {
      const {hits,hp,tier,weapon,target,upgrade}=game;
      const small=canvas.clientWidth<610, s=small?1.36:1;
      c.save(); c.translate(72,69); c.scale(s,s);
      label('LV '+(tier+1),0,0,21,'#ffce76','left','monospace',700);
      label(names[tier],69,0,21,'#fff0ca');
      const count=(target || weapon.hits+1)-weapon.hits;
      for(let i=0;i<count;i++) {
        c.fillStyle=(!target || hits-weapon.hits>i)?'#ffca6b':'#574738';
        c.fillRect(i*172/count,12,172/count-4,4);
      }
      if(target) label(hits+' / '+target,184,19,16,'#e4d7bd','left','monospace');
      else label(en?'MAX':'满级',184,19,16,'#82f7ea');
      c.restore();
      c.save();c.translate(1008,69);c.scale(s,s);
      label((en?'Hits  ':'击落  ')+hits,0,0,22,'#f1eddf','right');
      for(let i=0;i<3;i++){
        c.fillStyle=i<hp?'#ff7783':'#48303b';
        c.fillRect(-109+38*i,11,33,6);
      }
      c.restore();
      if (upgrade>0 && hp && !paused) {
        c.save(); c.globalAlpha=Math.min(1,upgrade*3);
        c.shadowColor='#081225'; c.shadowBlur=7;
        label((en?'UPGRADE   ·   ':'升级   ·   ')+names[tier],540,small?124:70,small?31:23,'#ffe096','center','system-ui',600);
        c.restore();
      }
      if(paused || !hp) {
        c.fillStyle='#050916cf';c.fillRect(0,0,1080,600);
        const title=paused?(en?'Paused':'已暂停'):(en?'Core lost':'核心失守');
        label(title,540,260,55,'#f9e7c5','center','Georgia, serif');
        label((en?'Hits  ':'击落  ')+hits+'    ·    LV '+(tier+1)+'    '+names[tier],540,320,27,'#ecdfc6','center');
        const action=paused?(en?'Tap to resume':'点击继续'):(en?'Tap to retry':'点击再来一次');
        label(action,540,385,29,'#8ef2df','center');
      }
    }
    return function draw(game,paused,boost) {
      const {time:t,heading,weapon,flash,hurt}=game;
      c.fillStyle='#060610';c.fillRect(0,0,1080,600);
      sky(reduced.matches?0:t,.66);
      if (hurt>.44 && !reduced.matches) glow(540,300,180,'#fb453333');
      for(const p of game.sparks) dot(p.x,p.y,Math.min(2.5,p.life*7),p.color);
      for(const f of game.foes) enemy(f,t);
      turret(t*.54,heading,boost,weapon.barrels,flash/.085,weapon.power>1);
      for(const b of game.shots) round(b.x,b.y,b.dx,b.dy,b.age,b.piercing);
      hud(game,paused);
    };
  }
  // project.js remounts the case study when the reader switches languages.
  let detach = null;
  function mount() {
    const top=document.querySelector('.case-top');
    if (!top || document.body.dataset.project!=='mini' || document.querySelector('#orbit-sentinel')) return;
    const saved=detach?.();
    const en=document.documentElement.lang.startsWith('en');
    const pick=(english,chinese)=>en?english:chinese;
    const root=document.createElement('section');
    root.id='orbit-sentinel';root.className='wrap';
    const help=pick('Click or hold to fire along the barrel. Hold <kbd>Space</kbd> to turn faster.',
      '点击沿枪口方向射击，按住连射。按住 <kbd>空格</kbd> 加快旋转。');
    root.innerHTML=`
      <div class="osPoster">
        <small>TEAM 11　 /　 ${pick('WEB DEMO','网页演示')}</small>
        <h2>Orbit Sentinel</h2>
        <p>${pick('Time your shots as the cannon turns. Unlock rapid fire, twin barrels and piercing rounds at 3, 8 and 15 hits.',
          '等枪口转向目标再开火。击落 3、8、15 个目标，依次解锁速射、双管和穿透弹。')}</p>
        <button type="button">▶　${pick('Play demo','试玩演示')}</button>
      </div>
      <div class="osBar">
        <span id="osHelp">${help}</span>
        <a href="https://cleptiq.itch.io/orbit-sentinel-team-11" target="_blank" rel="noopener">${pick('Full game on itch.io','在 itch.io 玩团队原版')} ↗</a>
      </div>`;
    top.after(root);
    const poster=root.querySelector('.osPoster'), bar=root.querySelector('.osBar');
    const launch=poster.querySelector('button'), outbound=bar.querySelector('a');
    let tipTimeout, finish;
    const hint=pick('Opens in a new tab','将在新标签页打开');
    outbound.dataset.tip=hint;
    outbound.onclick=()=>{
      clearTimeout(tipTimeout);
      outbound.classList.add('sent');outbound.dataset.tip=pick('Opening itch.io…','正在打开 itch.io…');
      tipTimeout=setTimeout(()=>{outbound.classList.remove('sent');outbound.dataset.tip=hint},2200);
    };
    function start(previous) {
      if (finish) return;
      poster.hidden=true;
      const canvas=document.createElement('canvas');
      canvas.width=1080;canvas.height=600;canvas.tabIndex=0;
      canvas.setAttribute('aria-label',pick('Orbit Sentinel. Hold Enter to shoot. P pauses.','轨道射击。按住回车连射，P 暂停。'));
      canvas.setAttribute('aria-describedby','osHelp');
      const controls=document.createElement('div');
      controls.className='osControls';
      controls.innerHTML=`<button type="button" class="touchBoost">${pick('Boost','加速')}</button>
        <button type="button">${pick('Pause','暂停')}</button>
        <button type="button">${pick('Exit demo','退出演示')}</button>`;
      const [boost,pause,quit]=controls.querySelectorAll('button');
      const key=bar.querySelector('kbd');
      bar.before(canvas);outbound.before(controls);
      window.dispatchEvent(new Event('play-surface'));
      const draw=view(canvas,en);
      let game=previous||new SentinelSim(), paused=!!previous && !!game.hp;
      let raf=0, last=0, fireKey=false, boostKey=false, trigger=null, accelerator=null;
      const boosting=()=>boostKey||accelerator!==null;
      function feedback(){
        key.classList.toggle('lit',boosting());
        boost.classList.toggle('lit',boosting());
        pause.textContent=paused?pick('Resume','继续'):pick('Pause','暂停');
        pause.disabled=!game.hp;boost.disabled=!game.hp||paused;
      }
      function release(){
        fireKey=boostKey=false;trigger=accelerator=null;
        feedback();
      }
      function frame(now) {
        raf=0;
        if(!canvas.isConnected||paused||!game.hp) return;
        if(last) game.update(Math.min(.075,(now-last)/1000),fireKey||trigger!==null,boosting());
        last=now;
        if(!game.hp) release();
        draw(game,paused,boosting());
        if(game.hp) raf=requestAnimationFrame(frame);
      }
      function play(){
        paused=false;last=0;feedback();
        canvas.focus({preventScroll:true});
        if(!raf) raf=requestAnimationFrame(frame);
      }
      function suspend(){
        if(!game.hp||paused) return;
        paused=true;cancelAnimationFrame(raf);raf=0;
        release();draw(game,true,false);
      }
      function visibility(){ if(document.hidden) suspend(); }
      const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting) suspend()});
      observer.observe(canvas);
      window.addEventListener('blur',suspend);
      document.addEventListener('visibilitychange',visibility);
      function shoot(){
        if(!game.hp){ game=new SentinelSim(); play(); }
        else if(paused) play();
        game.fire();
      }
      canvas.addEventListener('pointermove',e=>e.stopPropagation(),{passive:true});
      canvas.onpointerdown=e=>{
        if(e.button!==0||trigger!==null) return;
        e.preventDefault();
        canvas.focus({preventScroll:true});
        canvas.setPointerCapture(e.pointerId); trigger=e.pointerId;
        shoot();
      };
      boost.onpointerdown=e=>{
        if(e.button!==0||accelerator!==null) return;
        e.preventDefault();
        canvas.focus({preventScroll:true});
        boost.setPointerCapture(e.pointerId);accelerator=e.pointerId;feedback();
      };
      for(const event of ['pointerup','pointercancel','lostpointercapture']) {
        canvas.addEventListener(event,e=>{ if(e.pointerId===trigger)trigger=null; });
        boost.addEventListener(event,e=>{ if(e.pointerId===accelerator){accelerator=null;feedback()} });
      }
      canvas.onkeydown=e=>{
        if(!['Space','Enter','KeyP','Escape'].includes(e.code))return;
        e.preventDefault();if(e.repeat)return;
        if(e.code==='Space' && !paused && game.hp){boostKey=true;feedback()}
        if(e.code==='Enter'){fireKey=true;shoot()}
        if(e.code==='KeyP'&&game.hp) paused?play():suspend();
        if(e.code==='Escape')suspend();
      };
      canvas.onkeyup=e=>{
        if(e.code==='Space'){boostKey=false;feedback()}
        if(e.code==='Enter')fireKey=false;
      };
      canvas.onblur=()=>{fireKey=boostKey=false;feedback()};
      pause.onclick=()=>paused?play():suspend();
      finish=()=>{
        cancelAnimationFrame(raf);observer.disconnect();release();
        window.removeEventListener('blur',suspend);
        document.removeEventListener('visibilitychange',visibility);
        controls.remove();canvas.remove();poster.hidden=false;
        window.dispatchEvent(new Event('play-surface'));
        finish=null;
        return game;
      };
      quit.onclick=()=>{finish();launch.focus({preventScroll:true})};
      feedback();
      if(previous) draw(game,paused,false);
      else {root.scrollIntoView({block:'center'});play()}
    }
    launch.onclick=()=>start();
    detach=()=>{clearTimeout(tipTimeout);return finish?.()};
    if(saved) start(saved);
    else if(location.hash==='#orbit-sentinel') requestAnimationFrame(()=>root.scrollIntoView());
  }
  window.addEventListener('portfolio-language',mount);
  mount();
})();
