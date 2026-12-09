(() => {
  const section = document.querySelector('#sport-break');
  const canvas = section.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const pickers = [...section.querySelectorAll('[data-sport]')];
  const hit = section.querySelector('.sport-action');
  const steer = section.querySelector('.sport-steer');
  const message = section.querySelector('output');
  const copy = (zh,en) => document.documentElement.lang.startsWith('zh') ? zh : en;
  let mode=0, score=0, phase=0, playing=false, swing=0, returning=false;
  let lane=1, gate=2, skateX=240, last=0, frame=0, visible=true, transition=0, feedback='';
  let playerX=72, landing=166, contactX=0, contactY=0, bagAngle=0, bagSpeed=0, downTime=0;
  const held=new Set();
  function movePlayer(dx){playerX=Math.max(20,Math.min(183,playerX+dx));}
  function serve(){
    landing=landing<140?150+Math.random()*58:62+Math.random()*64;
    phase=0;returning=false;
  }
  function shuttle(t){
    if(returning)return {x:contactX+(367-contactX)*t,y:contactY+(80-contactY)*t-70*Math.sin(Math.PI*t)};
    return {x:367+(landing-367)*t,y:80+64*t-98*Math.sin(Math.PI*t)};
  }
  function tell(zh,en){ feedback=copy(zh,en); labels(); }
  const panel=section.querySelector('#sport-panel'), invite=section.querySelector('#sport-yes');
  function labels(){
    section.querySelector('#sport-question').textContent=copy('想和我一起运动吗？','Want to play a sport with me?');
    invite.textContent=panel.hidden?copy('是','Yes'):copy('收起','Close');
    invite.setAttribute('aria-expanded',String(!panel.hidden));
    section.querySelector('h3').textContent=copy('我打羽毛球，也练跆拳道、滑冰。','I play badminton, practise taekwondo and skate.');
    pickers.forEach((b,i)=>{b.textContent=copy(['羽毛球','跆拳道','滑冰'][i],['Badminton','Taekwondo','Skating'][i]);b.setAttribute('aria-pressed',String(i===mode));});
    section.querySelector('.sport-help').textContent=[
      copy('按住 ← → 跑位，球落到拍面时自动回击。','Hold ← or → to meet the shuttle with your racket.'),
      copy('按空格踢沙包。趁它回正前补踢，倒地得分。','Press Space to kick. Strike again before the bag settles to topple it.'),
      copy('左右换道，从两面旗之间滑过。','Change lanes to pass between the flags.')
    ][mode];
    hit.textContent=playing?[copy('接球中','Rally'),copy('踢沙包','Kick'),copy('滑行中','Skating')][mode]:copy('开始','Start');
    hit.disabled=!!transition||(playing&&mode!==1);
    steer.hidden=mode===1;
    steer.querySelector('[data-lane="-1"]').ariaLabel=copy('向左移动','Move left');
    steer.querySelector('[data-lane="1"]').ariaLabel=copy('向右移动','Move right');
    message.textContent=feedback+'  '+score+' / 3';
  }
  function select(i){
    held.clear();playerX=72;landing=166;bagAngle=bagSpeed=downTime=0;
    mode=i;score=phase=swing=transition=0;returning=playing=false;
    lane=1;gate=2;skateX=240;last=0;feedback='';labels();draw();
  }
  function point(){
    score++; if(score===3){transition=.95;tell('完成，准备下一项','Complete · next sport');}
    else tell('好！','Nice!');
  }
  function action(){
    if(transition)return;
    if(!playing){playing=true;phase=0;labels();wake();return;}
    if(mode!==1||swing>0||downTime>0)return;
    swing=.24;bagSpeed+=3.65;
    draw();
  }
  function changeLane(d){if(mode===2&&playing&&!transition)lane=Math.max(0,Math.min(2,lane+d));}
  function update(dt){
    if(transition){transition-=dt;if(transition<=0){select((mode+1)%3);playing=true;labels();}return;}
    swing=Math.max(0,swing-dt);
    if(mode===1){
      if(downTime>0){
        downTime=Math.max(0,downTime-dt);
        if(!downTime)bagAngle=bagSpeed=0;
      }else{
        bagSpeed+=(-7*bagAngle-1.7*bagSpeed)*dt;
        bagAngle=Math.max(0,bagAngle+bagSpeed*dt);
        if(bagAngle>=1.48){bagAngle=Math.PI/2;bagSpeed=0;downTime=.85;point();}
      }
      return;
    }
    if(mode===0)movePlayer((Number(held.has('ArrowRight'))-Number(held.has('ArrowLeft')))*175*dt);
    phase+=dt/(mode===0?(returning?1.05:1.65):mode===1?1.65:2.1);
    if(mode===0&&!returning&&phase>.55){
      const ball=shuttle(Math.min(1,phase));
      if(Math.hypot(ball.x-playerX-42,ball.y-88)<18){
        contactX=ball.x;contactY=ball.y;phase=0;returning=true;swing=.26;point();return;
      }
    }
    if(mode===2)skateX+=(150+90*lane-skateX)*(1-Math.exp(-14*dt));
    if(phase>=1){
      if(mode===2){if(Math.abs(skateX-(150+90*gate))<25)point();else tell('错过旗门，再来','Missed gate · try again');gate=(gate+(Math.random()<.5?1:2))%3;}
      if(mode===0&&!returning)tell('落地了，再接一球','Shuttle down · try again');
      if(mode===0)serve();else phase=0;
    }
  }
  let ink,accent,lines;
  function palette(){
    const dark=document.documentElement.dataset.theme==='dark';
    ink=dark?'#ebdfbf':'#473f32';accent=dark?'#acccb8':'#477563';lines=dark?'#67766a':'#8b988c';
  }
  function stroke(points,color,w=2){
    ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();
  }
  function oval(x,y,rx,ry,color,fill=false,angle=0){
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2);ctx.strokeStyle=ctx.fillStyle=color;ctx.lineWidth=2;fill?ctx.fill():ctx.stroke();
  }
  function person(x,y,dir,kick=false){
    ctx.save();ctx.translate(x,y);ctx.scale(dir,1);oval(0,-38,6,6,ink,true);
    stroke([[0,-28],[-3,-12],[3,0]],accent,7);
    stroke([[-3,-11],[-12,1],[-16,12]],ink,3);
    stroke(kick?[[0,-9],[14,-21],[41,-26]]:[[0,-9],[10,0],[17,7]],ink,3);
    stroke([[0,-26],[10,-17],[18,-24]],ink,3);ctx.restore();
  }
  function draw(){
    const w=Math.max(1,canvas.clientWidth),h=w*185/480,scale=Math.min(devicePixelRatio||1,2);
    if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);}
    ctx.setTransform(canvas.width/480,0,0,canvas.height/185,0,0);ctx.clearRect(0,0,480,185);ctx.lineJoin=ctx.lineCap='round';
    const t=playing?Math.min(1,phase):.35;
    if(mode===0){
      stroke([[23,155],[451,155],[422,130],[52,130],[23,155]],lines,1);
      for(let i=0;i<5;i++)stroke([[235,89+i*6],[246,96+i*6]],lines,1);
      stroke([[235,146],[235,86],[246,93],[246,153]],accent,2);
      person(playerX,133,1);person(408,124,-1);
      const lift=swing>0?16:0;
      stroke([[playerX+18,109],[playerX+37,96-lift]],ink);oval(playerX+42,88-lift,8,14,accent,false,.5);
      stroke([[390,100],[373,87]],ink);oval(367,80,8,13,accent,false,-.5);
      const {x,y}=shuttle(t);
      ctx.save();ctx.translate(x,y);ctx.rotate(returning?2.4:-.8);
      stroke([[0,0],[-5,-10],[5,-10],[0,0]],ink,1.5);stroke([[0,-1],[0,-9]],ink,1);oval(0,1,2.5,2.5,accent,true);ctx.restore();
    }else if(mode===1){
      stroke([[75,152],[386,152]],lines,1);person(205,136,1,swing>0);
      ctx.save();ctx.translate(252,149);ctx.rotate(bagAngle);
      oval(0,-4,16,5,lines,true);stroke([[0,-5],[0,-22]],ink,4);
      ctx.fillStyle=accent;ctx.beginPath();ctx.roundRect(-12,-71,24,53,9);ctx.fill();
      stroke([[-10,-58],[10,-58]],lines);stroke([[-10,-32],[10,-32]],lines);ctx.restore();
    }else{
      for(let i=0;i<4;i++)stroke([[218+i*15,38],[88+i*101,169]],lines,1);
      const gx=240+(gate-1)*(18+72*t),gy=43+99*t*t,span=9+17*t;
      for(const sign of [-1,1]){const x=gx+sign*span;stroke([[x,gy],[x,gy-11-10*t],[x+sign*9,gy-7-10*t],[x,gy-5-10*t]],accent);}
      person(skateX,139,1);stroke([[skateX-23,154],[skateX-10,154]],ink);stroke([[skateX+10,149],[skateX+23,147]],ink);
    }
  }
  function tick(now){
    frame=0;if(!playing||!visible||document.hidden)return;
    if(last)update(Math.min(.05,(now-last)/1000));last=now;draw();wake();
  }
  function wake(){if(playing&&visible&&!document.hidden&&!frame)frame=requestAnimationFrame(tick);}
  invite.onclick=()=>{
    panel.hidden=!panel.hidden;
    select(0);
    if(!panel.hidden)pickers[0].focus({preventScroll:true});
  };
  pickers.forEach((b,i)=>b.onclick=()=>select(i));hit.onclick=()=>{action();canvas.focus({preventScroll:true});};
  steer.querySelectorAll('button').forEach(b=>b.onclick=()=>{const d=Number(b.dataset.lane);if(mode===0&&playing)movePlayer(18*d);else changeLane(d);canvas.focus({preventScroll:true});});
  canvas.onclick=e=>{canvas.focus({preventScroll:true});if(!playing||mode===1)action();else{const box=canvas.getBoundingClientRect();if(mode===0)movePlayer((e.clientX-box.left)*480/box.width-42-playerX);else changeLane(e.clientX<box.left+box.width/2?-1:1);}};
  canvas.onkeydown=e=>{if([' ','Enter','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(e.repeat)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){held.add(e.key);changeLane(e.key==='ArrowLeft'?-1:1);}else action();}};
  canvas.onkeyup=e=>held.delete(e.key);
  canvas.onblur=()=>held.clear();
  window.addEventListener("blur",()=>held.clear());
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;wake();}).observe(section);
  document.addEventListener('visibilitychange',()=>{last=0;wake();});
  new ResizeObserver(draw).observe(canvas);window.addEventListener('portfolio-language',()=>{feedback='';labels();});
  window.addEventListener('portfolio-theme',()=>{palette();draw();});palette();select(0);
})();
