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
  let gate=2, last=0, frame=0, visible=true, transition=0, feedback='';
  let playerX=72, landing=166, contactX=0, contactY=0, bagAngle=0, bagSpeed=0, downTime=0;
  const held=new Set();
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
  function ease(x){x=clamp(x,0,1);return x*x*(3-2*x)}
  let clock=0,speed=0,stride=0,target=null,bot=398,botGoal=398,botSpeed=0,botStride=0,botSwing=0,serveX=362,flash=0,drag=null,queued=false;
  function move(dt){
    const d=Number(held.has('ArrowRight'))-Number(held.has('ArrowLeft'));
    const [low,high,max]=[[24,208,226],[62,227,192],[96,384,209]][mode];
    if(d)target=null;
    const desired=d?max*d:target===null?0:clamp((target-playerX)*13,-max,max);
    speed+=(desired-speed)*(1-Math.exp(-dt*(mode===2?6:17)));
    const old=playerX;playerX=clamp(playerX+speed*dt,low,high);
    if(playerX===low||playerX===high)speed=0;
    stride+=Math.abs(playerX-old)*.119;
  }
  function serve(){
    serveX=bot-36;botSwing=.38;
    landing=landing<115?136+Math.random()*62:32+Math.random()*70;
    phase=0;returning=false;
  }
  function shuttle(t){
    if(returning)return {x:mix(contactX,botGoal-36,t),y:mix(contactY,75,t)-44*Math.sin(Math.PI*t)};
    return {x:mix(serveX,landing,t),y:75+69*t-84*Math.sin(Math.PI*t)};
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
      copy('按住 ← → 或拖动跑位，靠近来球自动挥拍。','Hold ← → or drag to move. Get close to swing.'),
      copy('← → 进退，空格或轻点出腿。趁沙包回摆时补一脚。','Move with ← →. Tap or press Space to kick again as the bag swings back.'),
      copy('按住 ← → 或拖动滑行，穿过旗门。','Hold ← → or drag to glide between the flags.')
    ][mode];
    hit.textContent=playing?[copy('接球中','Rally'),copy('踢沙包','Kick'),copy('滑行中','Skating')][mode]:copy('开始','Start');
    hit.disabled=!!transition||(playing&&mode!==1);
    steer.hidden=false;
    steer.querySelector('[data-lane="-1"]').ariaLabel=copy('向左移动','Move left');
    steer.querySelector('[data-lane="1"]').ariaLabel=copy('向右移动','Move right');
    message.textContent=feedback+'  '+score+' / 3';
  }
  function select(i){
    held.clear();playerX=[72,220,240][i];landing=67;target=drag=null;queued=false;
    clock=speed=stride=botSpeed=botStride=botSwing=flash=0;bot=botGoal=398;serveX=362;bagAngle=bagSpeed=downTime=0;
    mode=i;score=phase=swing=transition=0;returning=playing=false;
    gate=2;last=0;feedback='';labels();draw();
  }
  function point(){
    score++; if(score===3){transition=.95;tell('完成，准备下一项','Complete · next sport');}
    else tell('好！','Nice!');
  }
  function action(){
    if(transition)return;
    if(!playing){playing=true;phase=0;botSwing=.38;labels();wake();return;}
    if(mode===1&&!downTime){
      if(swing<=0)swing=.52;else if(swing<.2)queued=true;
    }
  }
  function update(dt){
    if(transition){if(mode===0){phase+=dt/1.14;bot+=(botGoal-bot)*(1-Math.exp(-dt*7))}swing=Math.max(0,swing-dt);flash=Math.max(0,flash-dt);transition-=dt;if(transition<=0){select((mode+1)%3);action()}return;}
    clock+=dt;move(dt);
    const old=swing;swing=Math.max(0,swing-dt);flash=Math.max(0,flash-dt);
    if(mode===1){
      if(downTime>0){
        downTime=Math.max(0,downTime-dt);
        if(!downTime)bagAngle=bagSpeed=0;
      }else{
        if(old>.29&&swing<=.29){
          const gap=252+32*Math.sin(bagAngle)-playerX;
          if(gap<=61){bagSpeed=Math.max(0,bagSpeed)+3.9;flash=.14;tell('再踢！','Again!')}
          else tell('靠近一点','Move closer');
        }
        if(!swing&&queued){swing=.52;queued=false}
        bagSpeed+=(-6.5*bagAngle-1.55*bagSpeed)*dt;
        bagAngle=Math.max(0,bagAngle+bagSpeed*dt);
        if(bagAngle===0)bagSpeed=0;
        if(bagAngle>=1.48){bagAngle=Math.PI/2;bagSpeed=0;downTime=.85;queued=false;point()}
      }
      return;
    }
    phase+=dt/(mode===0?(returning?1.14:1.75):2.1);
    if(mode===0){
      botSwing=Math.max(0,botSwing-dt);
      const dest=returning?botGoal:390+14*Math.sin(clock*1.9);
      const before=bot;bot+=clamp((dest-bot)*(1-Math.exp(-dt*9)),-178*dt,178*dt);
      botSpeed=(bot-before)/dt||0;botStride+=Math.abs(bot-before)*.12;
      if(!returning&&phase>.58){
        const ball=shuttle(Math.min(1,phase)),dx=ball.x-playerX;
        const reach=Math.hypot(dx,ball.y-105);
        if(ball.y>=57&&ball.y<=115&&reach<53&&dx>=-18){
          contactX=ball.x;contactY=ball.y;phase=0;returning=true;swing=.42;flash=.14;
          
          botGoal=bot>390?328+Math.random()*39:412+Math.random()*37;
          point();return;
        }
      }
    }
    if(phase>=1){
      if(mode===2){if(Math.abs(playerX-(150+90*gate))<25)point();else tell('错过旗门，再来','Missed gate · try again');gate=(gate+(Math.random()<.5?1:2))%3;}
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
  function pose(keys,p){
    let i=1;while(i<keys.length-1&&p>keys[i][0])i++;
    const a=keys[i-1],b=keys[i],k=ease((p-a[0])/(b[0]-a[0]));
    return [mix(a[1],b[1],k),mix(a[2],b[2],k)]
  }
  function person(x,floor,dir){
    const cpu=dir<0,run=clamp((cpu?-botSpeed:speed)/180,-1,1),pace=Math.abs(run);
    const step=cpu?botStride:stride,t=clock,ice=mode===2,kick=mode===1?clamp(1-swing/.52,0,1):0;
    const wind=mode===0&&playing?(cpu?(returning?ease((phase-.73)/.19):0):(!returning?ease((phase-.45)/.18)*(1-ease((phase-.89)/.1)):0)):0;
    const follow=mode===0?(cpu?botSwing/.38:swing/.42):0;
    const sway=ice?Math.sin(t*4.9):0,extend=kick?Math.sin(Math.PI*kick):0;
    const bob=playing?Math.sin(t*4)*.95-pace*3*Math.abs(Math.sin(step)):0;
    const hip=[run*2+sway*4,-22+bob+(ice?4:0)-extend*2];
    const shoulder=[hip[0]+3+run*5-extend*10+follow*4+sway*4,hip[1]-17+wind*2];
    ctx.save();ctx.translate(x,floor);ctx.scale(dir,1);
    ctx.globalAlpha=.28;oval(0,1,18+pace*5,2.1,lines,true);ctx.globalAlpha=1;
    for(const side of [-1,1]){
      if(mode===1&&side===1&&kick>0&&kick<1){
        const reach=clamp(252+32*Math.sin(bagAngle)-playerX-11,19,50);
        const knee=pose([[0,8,-12],[.26,12,-36],[.44,reach*.52,-33],[.66,12,-35],[1,8,-12]],kick);
        const toe=pose([[0,14,0],[.25,4,-20],[.44,reach,-36],[.54,reach-2,-35],[.72,6,-20],[1,14,0]],kick);
        stroke([hip,knee,toe,[toe[0]+4,toe[1]-2]],ink,3);continue
      }
      const a=step+(side<0?Math.PI:0);
      const foot=ice?[side*(10+7*(1-side*sway)),side*sway*2-2]:
        [side*(11-pace*7)+14*Math.cos(a)*pace, -9*Math.max(0,Math.sin(a))*pace];
      const knee=[(hip[0]+foot[0])*.5+4+pace*4,(hip[1]+foot[1])*.5+foot[1]*.3];
      stroke([hip,knee,foot,[foot[0]+4,foot[1]]],ink,3);
      if(ice)stroke([[foot[0]-6,foot[1]+2],[foot[0]+8,foot[1]+2],[foot[0]+10,foot[1]]],accent,1.4)
    }
    ctx.translate(...shoulder);
    const back=ice?[-21,3+sway*8]:mode===1?[6-extend*24,-4+extend*11]:[-11+wind*26-follow*9,12-wind*23];
    stroke([[0,0],[(back[0]-6)*.55,back[1]*.5+5],back],accent,2.7);
    stroke([[0,0],[hip[0]-shoulder[0],hip[1]-shoulder[1]]],accent,6.6);
    oval(1+run*1.6,-10,6,6,ink,true);
    if(ice)stroke([[0,0],[12,5],[23,3-sway*8]],ink,3);
    if(mode===1)stroke([[0,0],[9+extend*3,8],[14+extend*3,-3]],ink,3);
    if(mode===0){
      const ready=[38,-13+2*Math.sin(t*3)];
      let [rx,ry]=pose([[0,...ready],[.68,-19,-38],[1,-14,-46]],wind);
      if(follow>0){
        const at=cpu?[36,75-floor-shoulder[1]]:[contactX-x-shoulder[0],contactY-floor-shoulder[1]];
        [rx,ry]=pose([[0,...at],[.34,49,7],[.59,33,28],[1,...ready]],1-follow)
      }else if(wind>0){
        const q=cpu?ease((phase-.92)/.08):ease((phase-.63)/.14);
        const goal=cpu?[36,75-floor-shoulder[1]]:[clamp(shuttle(phase).x-x-shoulder[0],-20,49),clamp(shuttle(phase).y-floor-shoulder[1],-49,18)];
        rx=mix(rx,goal[0],q);ry=mix(ry,goal[1],q)
      }
      const angle=Math.atan2(ry,rx),r=Math.min(55,Math.max(20,Math.hypot(rx,ry))),wr=Math.max(6,r-26);
      const ux=Math.cos(angle),uy=Math.sin(angle),hand=[wr*ux,wr*uy];
      const bend=Math.sqrt(Math.max(0,15**2-(wr*.5)**2));
      const elbow=[hand[0]*.5+uy*bend*.72,hand[1]*.5+ux*bend];
      stroke([[0,0],elbow,hand],ink,3);
      stroke([hand,[ux*(r-11),uy*(r-11)]],ink,1.7);
      oval(ux*r,uy*r,12,7.7,accent,false,angle);
    }
    ctx.restore()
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
      person(playerX,144,1);person(bot,136,-1);
      if(flash>0){ctx.globalAlpha=flash/.14;oval(contactX,contactY,16-flash*85,16-flash*85,accent);ctx.globalAlpha=1}
      const {x,y}=shuttle(t);
      ctx.save();ctx.translate(x,y);ctx.rotate(returning?-2.15:1.02);
      stroke([[0,0],[-5,-10],[5,-10],[0,0]],ink,1.5);stroke([[0,-1],[0,-9]],ink,1);oval(0,1,2.5,2.5,accent,true);ctx.restore();
    }else if(mode===1){
      stroke([[75,152],[386,152]],lines,1);person(playerX,152,1);
      ctx.save();ctx.translate(252,149);ctx.rotate(bagAngle);
      oval(0,-4,16,5,lines,true);stroke([[0,-5],[0,-22]],ink,4);
      ctx.fillStyle=accent;ctx.beginPath();ctx.roundRect(-12,-71,24,53,9);ctx.fill();
      stroke([[-10,-58],[10,-58]],lines);stroke([[-10,-32],[10,-32]],lines);ctx.restore();
    }else{
      for(let i=0;i<4;i++)stroke([[218+i*15,38],[88+i*101,169]],lines,1);
      const gx=240+(gate-1)*(18+72*t),gy=43+99*t*t,span=9+17*t;
      for(const sign of [-1,1]){const x=gx+sign*span;stroke([[x,gy],[x,gy-11-10*t],[x+sign*9,gy-7-10*t],[x,gy-5-10*t]],accent);}
      person(playerX,152,1);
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
  const stopMove=()=>{held.clear();drag=target=null};
  steer.querySelectorAll('button').forEach(b=>{
    const key=Number(b.dataset.lane)<0?'ArrowLeft':'ArrowRight';
    let startX=0;
    b.onpointerdown=e=>{e.preventDefault();startX=playerX;
      if(!playing)action();
      canvas.focus({preventScroll:true});b.setPointerCapture(e.pointerId);held.add(key);
    };
    b.onpointerup=()=>{held.delete(key);if(Math.abs(playerX-startX)<9)target=startX+Number(b.dataset.lane)*19};
    b.onlostpointercapture=()=>held.delete(key);
    b.onclick=e=>{
      held.delete(key);if(e.detail===0){if(!playing)action();target=playerX+Number(b.dataset.lane)*32}
    }
  });
  function pointerX(e){const box=canvas.getBoundingClientRect();return (e.clientX-box.left)*480/box.width}
  canvas.onpointerdown=e=>{
    canvas.focus({preventScroll:true});
    const started=!playing;if(started)action();
    drag={x:pointerX(e),started,moved:false};canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag)return;
    const x=pointerX(e);
    if(Math.abs(drag.x-x)>3)drag.moved=true;
    if(drag.moved)target=x
  };
  canvas.onpointerup=e=>{
    if(drag&&!drag.started&&!drag.moved){if(mode===1)action();else target=pointerX(e)}
    drag=null
  };
  canvas.onpointercancel=stopMove;
  canvas.onkeydown=e=>{
    const key=({a:'ArrowLeft',d:'ArrowRight'})[e.key.toLowerCase()]||e.key;
    if(![' ','Enter','ArrowLeft','ArrowRight'].includes(key))return;
    e.preventDefault();if(e.repeat)return;
    if(key.startsWith('Arrow')){if(!playing)action();held.add(key)}else action()
  };
  canvas.onkeyup=e=>held.delete(({a:'ArrowLeft',d:'ArrowRight'})[e.key.toLowerCase()]||e.key);
  canvas.onblur=stopMove;window.addEventListener('blur',stopMove);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;last=0;wake();}).observe(section);
  document.addEventListener('visibilitychange',()=>{stopMove();last=0;wake();});
  new ResizeObserver(draw).observe(canvas);window.addEventListener('portfolio-language',()=>{feedback='';labels();});
  window.addEventListener('portfolio-theme',()=>{palette();draw();});palette();select(0);
})();
