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
  let gate=2, last=0, frame=0;
  let playerX=72, landing=166, contactX=0, contactY=0, bagAngle=0, bagSpeed=0;
  const held=new Set();
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
  function ease(x){x=clamp(x,0,1);return x*x*(3-2*x)}
  let clock=0,speed=0,stride=0,target=null,bot=398,botGoal=398,botSpeed=0,botStride=0,botSwing=0,serveX=362,flash=0,drag=null;
  function move(dt){
    const d=Number(held.has('ArrowRight'))-Number(held.has('ArrowLeft'));
    const [low,high,max]=[[24,208,226],[90,220,170],[96,384,209]][mode];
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
  const panel=section.querySelector('#sport-panel'), invite=section.querySelector('#sport-yes');
  const choices=section.querySelector('.kick-choices'),buttons=[...choices.querySelectorAll('[data-kick]')];
  const jumpButton=steer.querySelector('[data-jump]');
  const moves=[
    {name:['前踢','Front kick'], duration:.56, hit:.44, height:34, power:2.6},
    {name:['侧踢','Side kick'], duration:.67, hit:.46, height:38, power:3.2},
    {name:['腾空踢','Flying kick'], duration:.9, hit:.49, height:58, power:3.6},
    {name:['后翻踢','Backflip kick'], duration:1.06, hit:.5, height:55, power:4},
    {name:['跳跃','Jump'], duration:.9}
  ];
  const FRONT=0,SIDE=1,FLY=2,FLIP=3,JUMP=4;
  let motion=null,queued=null;
  function highlight(){
    buttons.forEach((b,i)=>b.classList.toggle('in-motion',i===motion?.id));
    jumpButton.classList.toggle('in-motion',motion?.id===JUMP);
  }
  function kick(id){
    play();
    if(motion){
      // A kick while airborne uses the existing jump arc, including its landing.
      if(motion.id===JUMP && (id===FRONT||id===FLY) && motion.p<.8){
        motion.id=FLY;
        motion.hit=Math.min(.85,Math.max(moves[FLY].hit,motion.p+.115));
        motion.windup=Math.min(.17,motion.hit-motion.p);
        highlight();
      }else queued=id;
      return;
    }
    motion={id,p:0,hit:moves[id].hit,windup:.17};
    message.textContent='';
    highlight();
  }
  function kickPose(){
    const {id,p,hit,windup}=motion;
    const flip=id===FLIP,airborne=id>=FLY;
    const flight=airborne?clamp((p-.14)/.72,0,1):0;
    const lift=4*flight*(1-flight),turn=flip?-2*Math.PI*ease(flight):0;
    const bend=airborne?5*(Math.sin(Math.PI*clamp(p/.14,0,1))+Math.sin(Math.PI*clamp((p-.86)/.14,0,1))):0;
    const push=airborne?lift:ease((p-.08)/.31)*ease((.94-p)/.37);
    const extend=id===JUMP?0:ease(1+(p-hit)/windup)*ease(1-(p-hit-.035)/Math.min(.15,.965-hit));
    const rise=lift*(flip?45:34);
    const clearance=flip?Math.max(0,playerX-206)*Math.max(0,Math.sin(turn)):0;
    const hip=[(id===SIDE?7:airborne?0:4)*push-clearance,-22+bend-rise];
    const angle=turn+(flip?0:airborne?.13*lift-.52*extend:id===SIDE?-.91*push:-.46*push);
    const local=(a,b)=>[hip[0]+a*Math.cos(angle)-b*Math.sin(angle),hip[1]+a*Math.sin(angle)+b*Math.cos(angle)];
    const blend=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
    const back=blend([-11+push*7,-rise],local(-6,14),lift);
    const knee=blend([hip[0]+1,-11+bend*.7-rise],local(6,6),lift);
    let foot=blend([11,-rise],local(7,11),push);
    let front=blend([10,-11+bend*.7-rise],local(13,-1),push);
    let contact=false;
    if(extend>0){
      const y=clamp(-moves[id].height,hip[1]-(airborne?11:16),hip[1]+12);
      // The near side of the pivoting bag at the height of the foot.
      const edge=252+(-y-3)*Math.tan(bagAngle)-12/Math.cos(bagAngle);
      const reach=hip[0]+Math.sqrt(Math.max(0,26*26-(y-hip[1])**2));
      const aim=edge-playerX-4;
      contact=aim<=reach+1;
      const end=[Math.min(reach,aim),y];
      const mid=blend(hip,end,.5);
      mid[1]-=Math.min(6,Math.sqrt(Math.max(0,26**2-(end[0]-hip[0])**2-(y-hip[1])**2))*.45);
      foot=blend(foot,end,extend);front=blend(front,mid,extend);
    }
    return {hip,local,back,knee,foot,front,contact,lift,push,turn};
  }
  function technique(x,floor){
    const {hip,local,back,knee,foot,front,lift,push,turn}=kickPose();
    const shoulder=local(2,-17);
    ctx.save();ctx.translate(x,floor);ctx.globalAlpha=.25;oval(0,1,18-7*lift,2,lines,true);ctx.globalAlpha=1;
    stroke([hip,knee,back,[back[0]+4*Math.cos(turn),back[1]+4*Math.sin(turn)]],accent,3);
    stroke([shoulder,local(-5,-9),local(3-15*push,-16+push*11)],accent,2.8);
    stroke([hip,shoulder],accent,6.6);oval(...local(3,-27),6,6,ink,true);
    stroke([shoulder,local(11,-10),local(15,-19)],ink,3);
    stroke([hip,front,foot,[foot[0]+4,foot[1]-1]],ink,3);
    if(turn && lift){
      ctx.globalAlpha=.32*lift;ctx.beginPath();ctx.arc(...hip,36,turn-1.6,turn-.4);
      ctx.strokeStyle=accent;ctx.lineWidth=1;ctx.stroke();
    }
    ctx.restore();
  }
  function training(dt){
    // The base is fixed. A damped return leaves the bag available for the next kick.
    bagSpeed+=(-52*bagAngle-10*bagSpeed)*dt;
    bagAngle=clamp(bagAngle+bagSpeed*dt,0,.58);
    if(!bagAngle)bagSpeed=0;
    if(!motion)return;
    const m=motion,move=moves[m.id],prev=m.p;
    m.p=Math.min(1,m.p+dt/move.duration);
    if(prev<m.hit && m.p>=m.hit){
      if(kickPose().contact)bagSpeed=move.power;
      else message.textContent=copy('再靠近沙包一点','Move closer to the bag');
    }
    if(m.p>=1){
      motion=null;highlight();
      if(queued!==null){const id=queued;queued=null;kick(id)}
    }
  }
  const trickLength=[.95,1.45];
  let trick=1,skateTime=0,paused=false;
  function labels(){
    const tkd=mode===1;
    choices.hidden=jumpButton.hidden=!tkd;
    hit.hidden=tkd;
    buttons.forEach((el,n)=>{
      el.textContent=copy(...moves[n].name);
      el.setAttribute('aria-keyshortcuts',String(n+1)+(n===FLIP?' S':''));
    });
    section.querySelector('#sport-question').textContent=copy('我喜欢哪些运动呢？','What sports do I enjoy?');
    invite.textContent=panel.hidden?copy('展开','Show me'):copy('收起','Close');
    invite.setAttribute('aria-expanded',String(!panel.hidden));
    section.querySelector('h3').textContent=copy('我打羽毛球，也练跆拳道、滑冰。','I play badminton, practise taekwondo and skate.');
    pickers.forEach((b,i)=>{
      b.textContent=copy(['羽毛球','跆拳道','滑冰'][i],['Badminton','Taekwondo','Skating'][i]);
      b.setAttribute('aria-pressed',String(i===mode));
    });
    const rally=paused?copy('继续','Resume'):playing?copy('暂停','Pause'):copy('开始','Start');
    const space=copy('空格','Space');
    const keys=[['← →',copy(['跑位','移动','滑行'][mode],['Move','Move','Glide'][mode])]];
    if(tkd)keys.push(['W',copy('跳跃','Jump')],[space,copy('出腿','Kick')],['S',copy('后翻踢','Backflip kick')]);
    else keys.push([space,mode===0?rally:copy('换动作','Trick')]);
    const help=section.querySelector('#sport-help');
    help.classList.toggle('kick-help',tkd);
    help.replaceChildren(...keys.map(([key,name])=>{
      const group=document.createElement('span'),kbd=document.createElement('kbd');
      kbd.textContent=key;group.append(kbd,' '+name);return group;
    }));
    const tip=document.createElement('small');
    tip.textContent=[
      copy('拖动也能跑位，靠近来球自动挥拍。','You can also drag to move. Get close to swing automatically.'),
      copy('起跳后按空格键接腾空踢。','Press Space mid-jump for a flying kick.'),
      copy('穿过旗门，试试旋转跳和燕式滑行。','Glide through the gates and try a spin jump or a spiral.')
    ][mode];
    help.append(tip);
    hit.textContent=mode===0?rally:copy('换动作','Trick');
    jumpButton.setAttribute('aria-keyshortcuts','W ArrowUp');
    jumpButton.ariaLabel=copy('跳跃','Jump');
    jumpButton.title=jumpButton.ariaLabel+' (W)';
    steer.querySelector('[data-lane="-1"]').ariaLabel=copy('向左移动','Move left');
    steer.querySelector('[data-lane="1"]').ariaLabel=copy('向右移动','Move right');
    canvas.setAttribute('aria-label',pickers[mode].textContent);
  }
  function select(i){
    stopClock();stopMove();playerX=[72,214,240][i];landing=67;
    motion=queued=null;highlight();
    clock=speed=stride=botSpeed=botStride=botSwing=flash=0;bot=botGoal=398;serveX=362;bagAngle=bagSpeed=0;
    mode=i;score=phase=swing=skateTime=0;returning=playing=paused=false;
    trick=1;gate=2;last=0;message.textContent='';labels();draw();
  }
  function play(){
    if(playing){wake();return}
    playing=true;last=0;
    if(mode===0){if(!paused)botSwing=.38;paused=false;labels()}
    wake();
  }
  function action(){
    if(mode===1){kick(FRONT);return}
    if(mode===0&&playing){
      stopClock();stopMove();paused=true;playing=false;labels();return;
    }
    play();
    if(mode===2&&skateTime<=0){
      trick=1-trick;
      skateTime=trickLength[trick];
      message.textContent=trick?copy('燕式滑行','Spiral'):copy('旋转跳','Spin jump');
    }
  }
  function update(dt){
    clock+=dt;move(dt);
    if(mode===1){training(dt);return}
    swing=Math.max(0,swing-dt);flash=Math.max(0,flash-dt);
    skateTime=Math.max(0,skateTime-dt);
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
          score++;message.textContent=copy('回球 ','Returns ')+score;return;
        }
      }
    }
    if(phase>=1){
      if(mode===2){
        if(Math.abs(playerX-(150+90*gate))<25)score++;
        message.textContent=copy('通过旗门 ','Gates ')+score;
        gate=(gate+(Math.random()<.5?1:2))%3;
        phase=0;
      }else{
        if(!returning)message.textContent=copy('再接一球','Try the next one');
        serve();
      }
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
  function drawSkater(x,floor,progress,trick){
    const pace=clamp(Math.abs(speed)/190,0,1),dir=speed<0?-1:1;
    const beat=clock*3.3+stride*.13,rock=Math.sin(beat);
    const p=progress,flight=trick===0?clamp((p-.16)/.65,0,1):0;
    const lift=4*flight*(1-flight),yaw=2*Math.PI*ease(flight);
    const crouch=trick===0?Math.sin(Math.PI*clamp(p/.16,0,1))+Math.sin(Math.PI*clamp((p-.81)/.19,0,1)):0;
    const spiral=trick===1?ease(p/.33)*ease((1-p)/.33):0;
    const side=Math.cos(yaw),turn=Math.sin(yaw),glide=1-lift-spiral;
    const bend=.12+.38*pace+.1*rock;
    const lean=glide*bend+spiral*1.24+.24*crouch;
    const hip=[glide*rock*3-spiral*4,-22+glide*(rock*rock+pace*3)+crouch*5-spiral*4];
    const sx=hip[0]+17*Math.sin(lean)*side,sy=hip[1]-17*Math.cos(lean);
    ctx.save();ctx.translate(x,floor);
    ctx.globalAlpha=.27;oval(0,1,17-7*lift,1.85,lines,true);
    ctx.scale(dir,1);
    if(pace>.03){
      ctx.globalAlpha=.48*pace*(1-lift);
      stroke([[-6,1],[-20,2],[-35,6]],lines,1);
      stroke([[-15,4],[-30,7]],lines,.8)
    }
    ctx.globalAlpha=1;ctx.translate(0,-27*lift);
    for(const s of [-1,1]){
      const free=s<0,k=rock*s;
      const fx=glide*(s*8-pace*(5+6*k))+lift*(s*3*side+3*turn)+spiral*(free?-28:-3);
      const fy=-3-glide*Math.max(0,k)*pace*6-lift*(free?9:0)-spiral*(free?30:0);
      const knee=[(hip[0]+fx)/2+(5+2*pace)*glide+6*lift*side+1.7*spiral,
        (hip[1]+fy)/2+spiral*(free?1:0)-lift*(free?2:0)];
      stroke([hip,knee,[fx,fy]],free?accent:ink,3);
      ctx.save();ctx.translate(fx,fy);ctx.rotate(free?spiral*1.05+lift*.55:0);
      stroke([[0,0],[5*side,0]],free?accent:ink,3);
      stroke([[-4*side,2.6],[7*side,2.6],[9*side,1]],accent,1.35);
      ctx.restore()
    }
    ctx.translate(sx,sy);
    const spread=20-7*lift;
    for(const s of [-1,1]){
      const handX=s*spread*side+turn*4,handY=glide*(3-s*rock*6)+spiral*(s<0?-9:1)+lift*(s<0?9:-8);
      stroke([[0,0],[handX*.53+turn*s*5,handY*.5+3],[handX,handY]],s<0?accent:ink,2.8)
    }
    stroke([[0,0],[hip[0]-sx,hip[1]-sy]],accent,6.6);
    oval(side*(1+8*Math.sin(lean)),-10+3*spiral,6,6,ink,true);
    ctx.restore()
  }
  function person(x,floor,dir){
    const cpu=dir<0,run=clamp((cpu?-botSpeed:speed)/180,-1,1),pace=Math.abs(run);
    const step=cpu?botStride:stride,t=clock;
    const wind=mode===0&&(playing||paused)?(cpu?(returning?ease((phase-.73)/.19):0):(!returning?ease((phase-.45)/.18)*(1-ease((phase-.89)/.1)):0)):0;
    const follow=mode===0?(cpu?botSwing/.38:swing/.42):0;
    const bob=playing||paused?Math.sin(t*4)*.95-pace*3*Math.abs(Math.sin(step)):0;
    const hip=[run*2,-22+bob];
    const shoulder=[hip[0]+3+run*5+follow*4,hip[1]-17+wind*2];
    ctx.save();ctx.translate(x,floor);ctx.scale(dir,1);
    ctx.globalAlpha=.28;oval(0,1,18+pace*5,2.1,lines,true);ctx.globalAlpha=1;
    for(const side of [-1,1]){
      const a=step+(side<0?Math.PI:0);
      const foot=[side*(11-pace*7)+14*Math.cos(a)*pace,-9*Math.max(0,Math.sin(a))*pace];
      const knee=[(hip[0]+foot[0])*.5+4+pace*4,(hip[1]+foot[1])*.5+foot[1]*.3];
      stroke([hip,knee,foot,[foot[0]+4,foot[1]]],ink,3);
    }
    ctx.translate(...shoulder);
    const back=mode===1?[6,-4]:[-11+wind*26-follow*9,12-wind*23];
    stroke([[0,0],[(back[0]-6)*.55,back[1]*.5+5],back],accent,2.7);
    stroke([[0,0],[hip[0]-shoulder[0],hip[1]-shoulder[1]]],accent,6.6);
    oval(1+run*1.6,-10,6,6,ink,true);
    if(mode===1)stroke([[0,0],[9,8],[14,-3]],ink,3);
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
  const trainingScale=1.22;
  function draw(){
    const w=Math.max(1,canvas.clientWidth),h=w*185/480,scale=Math.min(devicePixelRatio||1,2);
    if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);}
    ctx.setTransform(canvas.width/480,0,0,canvas.height/185,0,0);ctx.clearRect(0,0,480,185);ctx.lineJoin=ctx.lineCap='round';
    const t=playing||paused?Math.min(1,phase):.35;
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
      ctx.save();ctx.translate(240,147);ctx.scale(trainingScale,trainingScale);ctx.translate(-240,-152);
      stroke([[75,152],[386,152]],lines,1);if(motion)technique(playerX,152);else person(playerX,152,1);
      ctx.save();ctx.translate(252,149);
      oval(0,-4,16,5,lines,true);ctx.rotate(bagAngle);stroke([[0,-5],[0,-22]],ink,4);
      ctx.fillStyle=accent;ctx.beginPath();ctx.roundRect(-12,-71,24,53,9);ctx.fill();
      stroke([[-10,-58],[10,-58]],lines);stroke([[-10,-32],[10,-32]],lines);ctx.restore();ctx.restore();
    }else{
      for(let i=0;i<4;i++)stroke([[218+i*15,38],[88+i*101,169]],lines,1);
      const gx=240+(gate-1)*(18+72*t),gy=43+99*t*t,span=9+17*t;
      for(const sign of [-1,1]){const x=gx+sign*span;stroke([[x,gy],[x,gy-11-10*t],[x+sign*9,gy-7-10*t],[x,gy-5-10*t]],accent);}
      drawSkater(playerX,152,skateTime>0?1-skateTime/trickLength[trick]:0,trick);
    }
  }
  function onScreen(){
    if(panel.hidden||document.hidden)return false;
    const rect=canvas.getBoundingClientRect();
    return rect.top<innerHeight && rect.bottom>0;
  }
  function stopClock(){
    if(frame)cancelAnimationFrame(frame);
    frame=last=0;
  }
  function tick(now){
    frame=0;
    if(!playing||!onScreen()){last=0;stopMove();return}
    if(last)update(clamp((now-last)/1000,0,.05));
    last=now;draw();
    frame=requestAnimationFrame(tick);
  }
  function wake(){
    if(playing && !frame && onScreen())frame=requestAnimationFrame(tick);
  }
  function focusField(){
    canvas.focus({preventScroll:true});
    const rect=canvas.getBoundingClientRect();
    if(rect.top<0||rect.bottom>innerHeight)panel.scrollIntoView({block:'nearest'});
  }
  function stopMove(){held.clear();drag=target=queued=null}
  invite.onclick=()=>{
    panel.hidden=!panel.hidden;
    select(0);
    if(!panel.hidden)focusField();
  };
  pickers.forEach((b,i)=>b.onclick=()=>{select(i);focusField()});
  hit.onclick=()=>{action();focusField()};
  jumpButton.onclick=()=>{kick(JUMP);focusField()};
  buttons.forEach((b,i)=>b.onclick=()=>{kick(i);focusField()});
  steer.querySelectorAll('[data-lane]').forEach(b=>{
    const key=Number(b.dataset.lane)<0?'ArrowLeft':'ArrowRight';
    let startX=0;
    b.onpointerdown=e=>{
      e.preventDefault();startX=playerX;play();
      focusField();b.setPointerCapture(e.pointerId);held.add(key);
    };
    b.onpointerup=()=>{held.delete(key);if(Math.abs(playerX-startX)<9)target=startX+Number(b.dataset.lane)*19};
    b.onlostpointercapture=()=>held.delete(key);
    b.onclick=e=>{
      if(e.detail===0){play();target=playerX+Number(b.dataset.lane)*32;focusField()}
    };
  });
  function pointerX(e){
    const box=canvas.getBoundingClientRect();
    const x=(e.clientX-box.left)*480/box.width;
    return mode===1?240+(x-240)/trainingScale:x;
  }
  canvas.onpointerdown=e=>{
    focusField();play();
    drag={x:pointerX(e),moved:false};canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag)return;
    const x=pointerX(e);
    if(Math.abs(drag.x-x)>3)drag.moved=true;
    if(drag.moved)target=x
  };
  canvas.onpointerup=e=>{
    if(drag&&!drag.moved){if(mode===0)target=pointerX(e);else action()}
    drag=null
  };
  canvas.onpointercancel=stopMove;
  function inputKey(e){
    const key=e.key.toLowerCase();
    return ({a:'ArrowLeft',d:'ArrowRight',w:'ArrowUp',s:'s'})[key]||e.key;
  }
  canvas.onkeydown=e=>{
    if(!onScreen()||e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
    const key=inputKey(e);
    const direct=mode===1?({ArrowUp:JUMP,s:FLIP,1:FRONT,2:SIDE,3:FLY,4:FLIP})[key]:undefined;
    const moveKey=key==='ArrowLeft'||key==='ArrowRight';
    if(!moveKey&&key!==' '&&key!=='Enter'&&direct===undefined)return;
    e.preventDefault();if(e.repeat)return;
    if(moveKey){play();held.add(key)}
    else if(direct!==undefined)kick(direct);
    else action();
  };
  canvas.onkeyup=e=>held.delete(inputKey(e));
  canvas.onblur=stopMove;window.addEventListener('blur',stopMove);
  // A single callback may contain both exit and entry records. Use the current layout.
  function syncViewport(){
    if(!onScreen()){stopClock();stopMove()}
    else wake();
  }
  new IntersectionObserver(syncViewport).observe(canvas);
  document.addEventListener('visibilitychange',syncViewport);
  window.addEventListener('focus',syncViewport);
  new ResizeObserver(()=>{draw();syncViewport()}).observe(canvas);
  window.addEventListener('portfolio-language',()=>{message.textContent='';labels()});
  window.addEventListener('portfolio-theme',()=>{palette();draw()});palette();select(0);
})();
