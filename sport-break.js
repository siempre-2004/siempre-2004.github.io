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
  function tell(zh,en){ feedback=copy(zh,en); labels(); }
  function labels(){
    section.querySelector('h3').textContent=copy('我打羽毛球，也练跆拳道、滑冰。','I play badminton, practise taekwondo and skate.');
    pickers.forEach((b,i)=>{b.textContent=copy(['羽毛球','跆拳道','滑冰'][i],['Badminton','Taekwondo','Skating'][i]);b.setAttribute('aria-pressed',String(i===mode));});
    section.querySelector('.sport-help').textContent=[
      copy('等球落到左侧球拍旁，点击挥拍。','Swing as the shuttle reaches the left racket.'),
      copy('光圈收进靶心时，点击踢靶。','Kick when the ring closes on the pad.'),
      copy('左右换道，从两面旗之间滑过。','Change lanes to pass between the flags.')
    ][mode];
    hit.textContent=playing?[copy('挥拍','Swing'),copy('踢靶','Kick'),copy('滑行中','Skating')][mode]:copy('开始','Start');
    hit.disabled=!!transition||(playing&&mode===2);
    steer.hidden=mode!==2;
    steer.querySelector('[data-lane="-1"]').ariaLabel=copy('向左换道','Move left');
    steer.querySelector('[data-lane="1"]').ariaLabel=copy('向右换道','Move right');
    message.textContent=feedback+'  '+score+' / 3';
  }
  function select(i){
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
    if(swing>0||mode===2||returning)return;
    swing=.26;
    if(mode===0&&phase>=.72&&phase<=1){returning=true;phase=0;point();}
    else if(mode===1&&phase>=.69&&phase<=.98){phase=0;point();}
    else tell('再等一下','A little later');
    draw();
  }
  function changeLane(d){if(mode===2&&playing&&!transition)lane=Math.max(0,Math.min(2,lane+d));}
  function update(dt){
    if(transition){transition-=dt;if(transition<=0){select((mode+1)%3);playing=true;labels();}return;}
    swing=Math.max(0,swing-dt);
    phase+=dt/(mode===0?(returning?1.05:1.65):mode===1?1.65:2.1);
    if(mode===2)skateX+=(150+90*lane-skateX)*(1-Math.exp(-14*dt));
    if(phase>=1){
      if(mode===2){if(Math.abs(skateX-(150+90*gate))<25)point();else tell('错过旗门，再来','Missed gate · try again');gate=(gate+(Math.random()<.5?1:2))%3;}
      if(mode===0&&!returning)tell('落地了，再接一球','Shuttle down · try again');
      phase=0;returning=false;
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
      person(72,133,1);person(408,124,-1);
      const lift=swing>0?16:0;
      stroke([[90,109],[109,96-lift]],ink);oval(114,88-lift,8,14,accent,false,.5);
      stroke([[390,100],[373,87]],ink);oval(367,80,8,13,accent,false,-.5);
      const u=returning?t:1-t,x=113+252*u,y=97-88*Math.sin(Math.PI*u)-15*u;
      ctx.save();ctx.translate(x,y);ctx.rotate(returning?2.4:-.8);
      stroke([[0,0],[-5,-10],[5,-10],[0,0]],ink,1.5);stroke([[0,-1],[0,-9]],ink,1);oval(0,1,2.5,2.5,accent,true);ctx.restore();
    }else if(mode===1){
      stroke([[75,152],[386,152]],lines,1);person(205,136,1,swing>0);
      stroke([[260,146],[260,99]],lines,4);oval(256,97,12,21,accent,true,-.24);
      oval(250,99,4,4,ink);oval(250,99,8+31*(1-t),8+31*(1-t),lines);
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
  pickers.forEach((b,i)=>b.onclick=()=>select(i));hit.onclick=action;
  steer.querySelectorAll('button').forEach(b=>b.onclick=()=>changeLane(Number(b.dataset.lane)));
  canvas.onclick=e=>{canvas.focus({preventScroll:true});if(!playing||mode!==2)action();else{const box=canvas.getBoundingClientRect();changeLane(e.clientX<box.left+box.width/2?-1:1);}};
  canvas.onkeydown=e=>{if([' ','Enter','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(e.repeat)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight')changeLane(e.key==='ArrowLeft'?-1:1);else action();}};
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;wake();}).observe(section);
  document.addEventListener('visibilitychange',()=>{last=0;wake();});
  new ResizeObserver(draw).observe(canvas);window.addEventListener('portfolio-language',()=>{feedback='';labels();});
  window.addEventListener('portfolio-theme',()=>{palette();draw();});palette();select(0);
})();
