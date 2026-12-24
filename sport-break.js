(() => {
  const section = document.querySelector('#sport-break');
  const canvas = section.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const pickers = [...section.querySelectorAll('[data-sport]')];
  const hit = section.querySelector('.sport-action');
  const smashButton = section.querySelector('[data-smash]');
  const steer = section.querySelector('.sport-steer');
  const message = section.querySelector('output');
  const copy = (zh,en) => document.documentElement.lang.startsWith('zh') ? zh : en;
  let mode=0, score=0, phase=0, playing=false, swing=null;
  let gate=2, last=0, frame=0;
  let playerX=72, landing=166, contactX=0, contactY=0, bagAngle=0, bagSpeed=0;
  const held=new Set();
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
  function ease(x){x=clamp(x,0,1);return x*x*(3-2*x)}
  let clock=0,speed=0,stride=0,target=null,bot=398,botGoal=398,botSpeed=0,botStride=0,botSwing=0,serveX=362,flash=0,drag=null;
  function move(dt){
    const d=Number(held.has('ArrowRight'))-Number(held.has('ArrowLeft'));
    const [low,high,max]=[[24,182,226],[90,214,155],[96,384,209]][mode];
    if(d)target=null;
    const desired=d?max*d:target===null?0:clamp((target-playerX)*13,-max,max);
    speed+=(desired-speed)*(1-Math.exp(-dt*(mode===2?6:17)));
    const old=playerX;playerX=clamp(playerX+speed*dt,low,high);
    if(playerX===low||playerX===high)speed=0;
    stride+=Math.abs(playerX-old)*.119;
  }
  let rally='ready',smash=false;
  function swingRacket(power){
    play();
    if(swing)return;
    const impact=power ? .32:.14;
    swing={power,time:0,impact,release:impact+.1,at:null};
    (power?smashButton:hit).classList.add('in-motion');
    if(rally==='ready')message.textContent='';
  }
  function shuttle(t){
    if(rally==='ready'){
      const f=swing?clamp(swing.time/swing.impact,0,1):0;
      return {x:playerX+mix(22,swing?.power?26:43,f),y:mix(99,swing?.power?39:82,f)-12*Math.sin(Math.PI*f)};
    }
    if(rally==='out')return {x:mix(contactX,botGoal-36,t),y:mix(contactY,smash?92:75,t)-(smash?6:52)*Math.sin(Math.PI*t)};
    return {x:mix(serveX,landing,t*(1+.34*(1-t))),y:mix(smash?92:75,144,t)-(smash?92:84)*Math.sin(Math.PI*t)};
  }
  function court(dt){
    flash=Math.max(0,flash-dt);botSwing=Math.max(0,botSwing-dt);
    const before=bot;
    bot+=clamp(botGoal-bot,-185*dt,185*dt);
    botSpeed=(bot-before)/dt||0;botStride+=Math.abs(bot-before)*.12;
    if(rally!=='ready')phase=Math.min(1,phase+dt/(rally==='in'?1.85:smash ? .52:1.14));
    if(swing){
      swing.time+=dt;
      const {power,time,impact,release}=swing;
      // The racket can only connect during the short, manually initiated stroke.
      if(!swing.at && rally!=='out' && time>=impact && time<=release){
        const ball=shuttle(phase),dx=ball.x-playerX;
        const reach=Math.hypot(dx-4,ball.y-(power?75:105));
        const high=power?ball.y<=70:ball.y>=54&&ball.y<=127;
        if(high && dx>=-6 && reach>=16 && reach<=57 && ball.x<234 && (ball.x<201||ball.y<=84)){
          swing.at=ball;swing.release=time;
          contactX=ball.x;contactY=ball.y;smash=power;flash=.14;
          botGoal=clamp(bot+(bot>390?-1:1)*(40+Math.random()*33),326,450);
          if(rally==='in')score++;
          message.textContent=(power?copy('跳杀','Jump smash'):copy('击球','Hit'))+(score?' · '+score:'');
          phase=0;rally='out';
        }
      }
      if(time>release+(power ? .44:.32)){
        (power?smashButton:hit).classList.remove('in-motion');
        swing=null;
      }
    }
    if(phase<1)return;
    if(rally==='out'){
      serveX=botGoal-36;botSwing=.38;
      landing=score===0?54:landing<115?128+Math.random()*45:46+Math.random()*40;
      rally='in';phase=0;
    }else{
      // A missed shot must finish before the next toss.
      if(!swing){
        rally='ready';score=phase=0;
        message.textContent=copy('球落地了，再来一球','Shuttle down. Try another shot.');
      }
    }
  }
  const panel=section.querySelector('#sport-panel'), invite=section.querySelector('#sport-yes');
  const choices=section.querySelector('.kick-choices'),buttons=[...choices.querySelectorAll('[data-kick]')];
  const jumpButton=steer.querySelector('[data-jump]');
  const moves=[
    {name:['前踢','Front kick'], duration:.77, hit:.46, power:2.6},
    {name:['侧踢','Side kick'], duration:.95, hit:.5, power:3.2},
    {name:['腾空踢','Flying kick'], duration:.94, hit:.5, power:3.6},
    {name:['后翻踢','Backflip kick'], duration:1.14, hit:.36, power:4},
    {name:['跳跃','Jump'], duration:.94}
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
      // Reuse the jump without resetting height or the landing clock.
      if(motion.id===JUMP && (id===FRONT||id===FLY) && motion.p<.8){
        motion.id=FLY;
        motion.hit=Math.min(.85,Math.max(moves[FLY].hit,motion.p+.118));
        motion.windup=Math.min(.17,motion.hit-motion.p);
        highlight();
      }else queued=id;
      return;
    }
    motion={id,p:0,hit:moves[id].hit,windup:.17};
    speed=0;
    message.textContent='';
    highlight();
  }
  const rad=Math.PI/180,legLength=14.3;
  function joint([x,y],a,r){
    return [x+r*Math.cos(a*rad),y+r*Math.sin(a*rad)];
  }
  // Two equal rigid links meet at the knee. Solve the planted leg from its ankle.
  function planted(hip,x,y){
    const dx=x-hip[0],dy=y-hip[1],axis=Math.atan2(dy,dx)/rad;
    const bend=Math.acos(Math.min(1,Math.hypot(dx,dy)/(2*legLength)))/rad;
    return [axis-bend,axis+bend];
  }
  function kickPose(p=motion?.p||0){
    const {id,hit,windup}=motion||{id:-1};
    const flip=id===FLIP,side=id===SIDE,air=id>=FLY;
    const ramp=(a,b)=>ease((p-a)/(b-a));
    const flight=air?clamp((p-.19)/.66,0,1):0;
    const lift=4*flight*(1-flight);
    const load=air?ramp(0,.105)*ramp(.19,.105):0;
    const land=air?ramp(.85,.904)*ramp(1,.904):0;
    const chamber=air?0:ramp(.055,.347)*ramp(.95,.70);
    const extend=id<0||id===JUMP?0:ramp(hit-windup,hit)*ramp(Math.min(.964,hit+.195),hit+.043);
    const pivot=side?ramp(.11,.43)*ramp(.92,.61):0;
    const lean=side?35*chamber+27*extend:14*chamber+7*extend;
    const walk=motion?0:clamp(Math.abs(speed)/160,0,1),step=Math.sin(stride)*walk;
    const base=25+(motion?0:Math.sin(clock*4)*.45)-Math.abs(step)*1.6;
    let sx=-5.6*chamber+(side?9.3:3.7)*extend-3*load;
    let sy=-base-3.3*chamber+6.8*load+5*land;
    const spring=air?ramp(.105,.19)*ramp(.904,.85):0;
    sy-=2.6*spring;
    let tilt=7-lean+21*load+15*land,turn=0;
    let leg=planted([sx,sy],9+step*3,-1.5-4*Math.max(0,-Math.cos(stride))*walk);
    let support=planted([sx,sy],-8-step*3,-1.5-4*Math.max(0,Math.cos(stride))*walk);
    let footAngle=0;
    const heelDir=4.6*Math.cos(pivot*Math.PI);
    let arm,other;
    if(!air){
      // Front kick: lead with the knee, snap the shin up and return to the chamber.
      // Side kick: pivot on the rear foot, fold the knee across, then drive the heel out.
      const fold=side?[-24,125]:[-31,106];
      const strike=side?[-41,-38]:[-28,-21];
      leg=leg.map((a,i)=>mix(mix(a,fold[i],chamber),strike[i],extend));
      footAngle=side?mix(10*chamber,-125,ramp(.275,.405)*ramp(.693,.56)):mix(37*chamber,-34,extend);
      arm=[67+9*chamber,-64+19*chamber];other=[21+4*chamber,-70+6*pivot];
    }else if(flip){
      // A flash kick rises off two feet. Contact precedes inversion. Let the
      // second leg trail the first over the top, then open out for the landing.
      const u=flight,tuck=ease(u/.25)*ease((1-u)/.23);
      const a=planted([0,-27.6],9,-1.5),b=planted([0,-27.6],-8,-1.5);
      if(u>0&&u<1){
        leg=pose([[0,...a],[.14,5,78],[.258,-25,-19],[.45,-106,-94],[.66,-204,-177],[.88,-269,-249],[1,a[0]-360,a[1]-360]],u);
        support=pose([[0,...b],[.2,65,133],[.37,-23,83],[.56,-99,-36],[.78,-199,-175],[1,b[0]-360,b[1]-360]],u);
        footAngle=(leg[1]-86+24*tuck-(leg[1]+274)*ease((u-.82)/.18))*ease(u/.12);
      }
      turn=-2*Math.PI*(.52*u+.48*ease(u));
      tilt+=turn/rad-19*tuck*ease((.62-u)/.32)+15*tuck*ease((u-.55)/.3);
      sy-=39*lift;
      sx-=lift*(6*ease(u/.21)+7*ease((u-.31)/.31));
      const swing=ramp(.1,.205)*ramp(.445,.25),open=ramp(.53,.73)*ramp(.96,.78);
      arm=[67+85*load-133*swing-60*open,-64+172*load-14*swing+75*open];
      other=[21+142*load-119*swing+24*open,-70+195*load-40*swing+91*open];
    }else{
      // Drive the knee up from takeoff. A mid-air strike only changes the
      // angles of the kicking leg, never the height of the jump.
      const tuck=ramp(.19,.395)*ramp(.85,.655);
      const fold=ramp(.19,.35)*ramp(.85,.73);
      sy-=30*lift;
      tilt+=5*tuck-25*extend;
      sx-=6*extend;
      support=[mix(support[0],58,tuck),mix(support[1],155,tuck)];
      leg=[mix(mix(leg[0],-19,fold),-13,extend),mix(mix(leg[1],104,fold),-6,extend)];
      footAngle=31*fold-83*extend;
      arm=[67+51*load-62*tuck+52*extend,-64+126*load-12*tuck+18*extend];
      other=[21+114*load+109*tuck,-70+173*load+47*tuck];
    }
    const hip=[sx,sy],shoulder=joint(hip,tilt-90,17.5);
    const head=joint(shoulder,tilt-83+17*pivot,9.5);
    const front=joint(hip,leg[0],legLength),foot=joint(front,leg[1],legLength);
    const knee=joint(hip,support[0],legLength),back=joint(knee,support[1],legLength);
    const toe=joint(foot,footAngle,4.5);
    const rearToe=flip?joint(back,(support[1]-90-(support[1]+270)*ease((flight-.82)/.18))*ease(flight/.14),4.6):[back[0]+heelDir,back[1]];
    const hand=([a,b],offset)=>{
      const start=joint(shoulder,tilt,offset),elbow=joint(start,a+tilt,9.5);
      return [start,elbow,joint(elbow,b+tilt,9)];
    };
    // Test toe and heel in the tilted pad's own frame, including its rounded ends.
    const co=Math.cos(bagAngle),sn=Math.sin(bagAngle);
    let overlap=0,depth=1;
    for(const [x,y] of [foot,toe]){
      const dx=playerX+x-252,dy=y+3;
      const h=sn*dx-co*dy,corner=Math.max(0,27-h,h-62);
      if(corner>10.5)continue;
      const d=dx*co+dy*sn+3+Math.sqrt(10.5**2-corner**2);
      if(d>overlap){overlap=d;depth=h}
    }
    return {hip,shoulder,head,front,foot,toe,knee,back,rearToe,lead:hand(arm,1.8),guard:hand(other,-1.8),overlap,depth,lift,tilt,turn};
  }
  function technique(x,floor){
    const {hip,shoulder,head,front,foot,toe,knee,back,rearToe,lead,guard,lift,tilt}=kickPose();
    ctx.save();ctx.translate(x,floor);
    ctx.globalAlpha=.27-.15*lift;oval(0,.25,18-6*lift,1.9,lines,true);ctx.globalAlpha=1;
    const limb=(path,color,w)=>{stroke(path.slice(0,2),color,w+.7);stroke(path.slice(1),color,w)};
    const arm=(path,color)=>{limb(path,color,2.65);oval(...path[2],1.98,1.98,color,true)};
    arm(guard,accent);limb([hip,knee,back,rearToe],accent,3.05);
    limb([hip,front,foot,toe],ink,3.2);
    stroke([shoulder,head],accent,3.1);
    stroke([hip,shoulder],accent,7.7);
    const belt=joint(hip,tilt-90,2),knot=joint(belt,tilt,3.9);
    stroke([joint(belt,tilt,-4),knot,joint(knot,tilt+77,5)],lines,1.65);
    stroke([knot,joint(knot,tilt+52,4)],lines,1.3);
    oval(...head,5.7,5.7,ink,true);arm(lead,ink);
    ctx.restore();
  }
  function training(dt){
    // Sample fast kicks between frames. Fire one impulse on first contact and
    // keep the moving face of the bag outside the foot through follow-through.
    const steps=Math.ceil(dt*180);
    for(let i=0;i<steps;i++){
      const delta=dt/steps;
      bagSpeed+=(-52*bagAngle-10*bagSpeed)*delta;
      bagAngle=clamp(bagAngle+bagSpeed*delta,0,.58);
      if(!bagAngle)bagSpeed=0;
      if(!motion)continue;
      const m=motion,move=moves[m.id],prev=m.p;
      m.p=Math.min(1,m.p+delta/move.duration);
      if(m.p>=m.hit-m.windup && m.p<m.hit+.14){
        const {overlap,depth}=kickPose();
        if(overlap>0){
          if(!m.connected){m.connected=true;bagSpeed=move.power}
          bagAngle=Math.min(.58,bagAngle+overlap/depth);
        }
        if(!m.connected && prev<m.hit+.045 && m.p>=m.hit+.045)
          message.textContent=copy('再靠近沙包一点','Move closer to the bag');
      }
      if(m.p>=1){
        motion=null;highlight();
        if(queued!==null){const id=queued;queued=null;kick(id)}
      }
    }
  }
  const trickLength=[1.26,1.94];
  let trick=1,skateTime=0,skateYaw=.38,skatePace=0,trickYaw=1.22;
  function labels(){
    const tkd=mode===1;
    choices.hidden=jumpButton.hidden=!tkd;
    hit.hidden=tkd;smashButton.hidden=mode!==0;
    smashButton.textContent=copy('跳跃扣杀','Jump smash');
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
    const normal=copy('击球','Hit');
    const space=copy('空格','Space');
    const keys=[['← →',copy(['跑位','移动','滑行'][mode],['Move','Move','Glide'][mode])]];
    if(tkd)keys.push(['W',copy('跳跃','Jump')],[space,copy('出腿','Kick')],['S',copy('后翻踢','Backflip kick')]);
    else if(mode===0)keys.push([space,normal],['S',smashButton.textContent]);
    else keys.push([space,copy('换动作','Trick')]);
    const help=section.querySelector('#sport-help');
    help.classList.toggle('kick-help',tkd);
    help.replaceChildren(...keys.map(([key,name])=>{
      const group=document.createElement('span'),kbd=document.createElement('kbd');
      kbd.textContent=key;group.append(kbd,' '+name);return group;
    }));
    const tip=document.createElement('small');
    tip.textContent=[
      copy('拖动也能跑位。趁球还在高处，跳起来扣杀。','Drag to move. Smash while the shuttle is high.'),
      copy('起跳后按空格键接腾空踢。','Press Space mid-jump for a flying kick.'),
      copy('穿过旗门，试试旋转跳和燕式滑行。','Glide through the gates and try a spin jump or a spiral.')
    ][mode];
    help.append(tip);
    hit.textContent=mode===0?normal:copy('换动作','Trick');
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
    mode=i;score=phase=skateTime=0;smash=playing=false;swing=null;rally='ready';
    hit.classList.remove('in-motion');smashButton.classList.remove('in-motion');
    trick=1;skateYaw=.38;skatePace=0;gate=2;last=0;message.textContent='';labels();draw();
  }
  function play(){
    if(playing){wake();return}
    playing=true;last=0;
    wake();
  }
  function action(){
    if(mode===1){kick(FRONT);return}
    if(mode===0){swingRacket(false);return}
    play();
    if(mode===2&&skateTime<=0){
      trick=1-trick;
      trickYaw=(skateYaw<0?-1:1)*(trick?1.18:.94);
      skateTime=trickLength[trick];
      message.textContent=trick?copy('燕式滑行','Spiral'):copy('旋转跳','Spin jump');
    }
  }
  function update(dt){
    clock+=dt;
    if(mode!==1 || !motion || motion.id===JUMP || motion.id===FLY)move(dt);
    if(mode===1){training(dt);return}
    if(mode===0){court(dt);return}
    skatePace+=(clamp(Math.abs(speed)/195,0,1)-skatePace)*(1-Math.exp(-dt*7));
    skateYaw+=(clamp(speed/202,-1,1)*.93-skateYaw)*(1-Math.exp(-dt*6));
    skateTime=Math.max(0,skateTime-dt);
    phase+=dt/2.1;
    if(phase>=1){
      if(Math.abs(playerX-(150+90*gate))<25)score++;
      message.textContent=copy('通过旗门 ','Gates ')+score;
      gate=(gate+(Math.random()<.5?1:2))%3;
      phase=0;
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
  // Coordinates are forward, sideways and up, in the skater's own frame.
  // Rotate that frame so blades, arms and shoulders turn with the hips.
  const add3=(a,b)=>a.map((v,i)=>v+b[i]);
  const between3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
  function skaterPose(p,trick){
    const jumping=trick===0;
    const ramp=(a,b)=>ease((p-a)/(b-a));
    const entry=ramp(0,.15)*ramp(1,.86);
    const u=jumping?clamp((p-.215)/.415,0,1):0;
    const lift=4*u*(1-u),turn=2*Math.PI*(.6*ease(u)+.4*u);
    const gather=jumping?ramp(.13,.31)*ramp(.65,.51):0;
    const kneeBend=jumping?ramp(0,.13)*ramp(.215,.13)+ramp(.625,.69)*ramp(.85,.69):0;
    const leave=jumping?ramp(.70,.845)*ramp(1,.86):0;
    const raise=jumping?0:ramp(.06,.34)*ramp(.96,.72);
    const spiral=jumping?0:ramp(.17,.42)*ramp(.89,.69);
    const angle=mix(skateYaw,trickYaw,entry)+turn;
    const pace=skatePace;
    const cycle=clock*4.6+stride*.067;
    const sway=Math.sin(cycle),shift=4*sway*(1-entry);
    const straight=jumping?ramp(.13,.22)*ramp(.69,.62):raise;
    const height=mix(23+2.2*Math.abs(sway)-pace*1.3,27.3,straight)-5*kneeBend;
    const hip=[-4*spiral,shift,height+3.3+21*lift];
    const lean=mix(.16+.14*pace,.025,straight)+.28*kneeBend+1.23*spiral+.13*leave;
    const shoulder=add3(hip,[17*Math.sin(lean),shift*.32,17*Math.cos(lean)]);
    const head=add3(shoulder,[9*Math.sin(.52*lean),0,9*Math.cos(.52*lean)]);
    const feet=[],arms=[];
    for(const s of [-1,1]){
      const free=s<0;
      // Push to a long outside extension, hold the glide, recover next to the skating foot.
      const strokePhase=((cycle/Math.PI+(free?0:1))%2);
      const push=ease(strokePhase/.52)*ease((1-strokePhase)/.38);
      const recover=ease((strokePhase-.18)/.41)*ease((1-strokePhase)/.3);
      const spread=push*(.72+.28*pace);
      let leg=[1.6-15*spread,s*(3.3+9*spread),-height+recover*(8+4*pace)];
      let pitch=.48*recover,edge=s*(.16+.48*spread);
      const standing=[1.2,.9,-height];
      if(jumping){
        const close=ramp(.21,.34)*ramp(.624,.52);
        const load=ramp(.025,.136)*ramp(.32,.15);
        const check=ramp(.51,.636)*ramp(.785,.677);
        // A crossed free foot in flight moves ahead of the landing skate,
        // sweeping back only after the supporting knee takes the load.
        const swing=[-13*load+10*check-22*leave, -3+5*close,
          -height+6*load+4*close+5*check+12*leave+1.3];
        leg=between3(leg,free?swing:standing,entry);
        pitch=mix(pitch,.53*close+(free?.53*leave+.25*load:0),entry);
        edge=mix(edge,free?-.2:.06,entry);
      }else{
        // Lift from the hip before tipping the torso, then keep the knee straight.
        const a=.52*raise+1.55*spiral;
        const arabesque=[-27.59*Math.sin(a),-1.6,-27.59*Math.cos(a)];
        leg=between3(leg,free?arabesque:[4*spiral,.85,-height],entry);
        pitch=mix(pitch,free?2.33*spiral+.35*raise:0,entry);
        edge=mix(edge,free?-.35:.04,entry);
      }
      const bladeClearance=Math.max(0,5.7*Math.sin(pitch)+3.2*Math.cos(pitch));
      leg[2]=Math.max(leg[2],bladeClearance-hip[2]);
      const root=add3(hip,[0,s*1.6,0]);
      const delta=[leg[0],leg[1]-s*1.6,leg[2]];
      const distance=Math.min(27.6,Math.hypot(...delta));
      const axis=delta.map(v=>v/Math.hypot(...delta));
      const ankle=add3(root,axis.map(v=>distance*v));
      // Locate the knee on a circle about the hip-to-ankle axis.
      const bend=Math.sqrt(Math.max(0,13.8**2-(distance/2)**2));
      const pole=[1,.18*s,0],dot=axis[0]+.18*s*axis[1];
      const perpendicular=pole.map((v,i)=>v-dot*axis[i]);
      const knee=add3(between3(root,ankle,.5),perpendicular.map(v=>v*bend/Math.hypot(...perpendicular)));
      feet.push({root,knee,ankle,pitch,edge,free});
      const start=add3(shoulder,[0,3.3*s,0]);
      let hand=[1+6*s*sway,s*18,-4-3*s*sway];
      if(jumping){
        hand=between3(hand,[-11,11*s,-9],kneeBend*ramp(.24,.115));
        hand=between3(hand,[8,-2*s,1.5],gather);
        hand=between3(hand,[s*10,s*15,2],leave);
      }else hand=between3(hand,[s*13,s*10,s<0?10:-7],spiral);
      const wrist=add3(start,hand);
      const elbow=add3(between3(start,wrist,.5),[4*gather,3.6*s*gather, -2.1-5.8*gather]);
      arms.push({start,elbow,wrist,free});
    }
    return {hip,shoulder,head,feet,arms,angle,turn,lift};
  }
  function drawSkater(x,floor,progress,trick){
    const {hip,shoulder,head,feet,arms,angle,lift}=skaterPose(progress,trick);
    const sin=Math.sin(angle),cos=Math.cos(angle);
    const view=([f,s,z])=>[f*sin+s*cos,-z+(f*cos-s*sin)*.095];
    ctx.save();ctx.translate(x,floor);
    ctx.globalAlpha=.26-.14*lift;oval(0,1,17-7*lift,1.85,lines,true);
    for(const f of feet){
      const [bx,by]=view(f.ankle);
      ctx.globalAlpha=.44*skatePace*ease((5-f.ankle[2])/1.7);
      if(ctx.globalAlpha>.01)stroke([[bx,by+3],[bx-14*Math.sin(skateYaw),5],[bx-29*Math.sin(skateYaw),9]],lines,.85);
    }
    ctx.globalAlpha=1;
    function leg({root,knee,ankle,pitch,edge,free}){
      const color=free?accent:ink;
      stroke([view(root),view(knee),view(ankle)],color,3.1);
      const toe=(a,h)=>{
        const f=a*Math.cos(pitch)+h*Math.sin(pitch);
        return view(add3(ankle,[f*Math.cos(edge),f*Math.sin(edge),h*Math.cos(pitch)-a*Math.sin(pitch)]));
      };
      stroke([toe(-.75,0),toe(4.1,0)],color,3.3);
      stroke([toe(.1,-1),toe(.1,-3),toe(4,-3),toe(4,-1)],lines,1);
      stroke([toe(-3,-2.8),toe(.5,-3.2),toe(5.7,-3.2),toe(7.1,-2)],accent,1.35);
    }
    function arm({start,elbow,wrist,free}){
      stroke([view(start),view(elbow),view(wrist)],free?accent:ink,2.85);
    }
    const far=sin>=0?1:0,near=1-far;
    leg(feet[far]);leg(feet[near]);arm(arms[far]);
    stroke([view(hip),view(shoulder)],accent,7);
    stroke(arms.map(a=>view(a.start)),accent,4.2);
    stroke([view(shoulder),view(head)],accent,2.7);
    oval(...view(head),5.7,5.7,ink,true);arm(arms[near]);
    ctx.restore();
  }
  function badmintonPlayer(x,floor,dir){
    const cpu=dir<0,run=clamp((cpu?-botSpeed:speed)/180,-1,1),pace=Math.abs(run);
    const step=cpu?botStride:stride,t=clock;
    const shot=cpu?null:swing;
    const wind=cpu?(rally==='out'?ease((phase-.69)/.22):0):shot?ease(shot.time/shot.impact):0;
    const follow=cpu?(botSwing>0?1-botSwing/.38:0):shot?clamp((shot.time-shot.release)/(shot.power ? .44:.32),0,1):0;
    const air=shot?.power?clamp((shot.time-.085)/.56,0,1):0;
    const lift=4*air*(1-air);
    const bend=shot?.power?Math.sin(Math.PI*clamp(shot.time/.085,0,1))+Math.sin(Math.PI*clamp((shot.time-.645)/.11,0,1)):0;
    const bob=playing?Math.sin(t*4)*.95-pace*3*Math.abs(Math.sin(step)):0;
    const hip=[run*2,-22+bob+5*bend];
    const shoulder=[hip[0]+3+run*5+6*Math.sin(follow*Math.PI)-5*lift*(1-wind),hip[1]-17];
    ctx.save();ctx.translate(x,floor);ctx.scale(dir,1);
    ctx.globalAlpha=.28;oval(0,1,18+pace*5-8*lift,2.1,lines,true);ctx.globalAlpha=1;
    ctx.translate(0,-30*lift);
    for(const side of [-1,1]){
      const a=step+(side<0?Math.PI:0);
      const foot=[mix(side*(11-pace*7)+14*Math.cos(a)*pace,side*(13-15*follow)-4,lift),-9*Math.max(0,Math.sin(a))*pace-lift*(side<0?10:3)];
      const knee=[(hip[0]+foot[0])*.5+4+pace*4+lift*5,(hip[1]+foot[1])*.5+foot[1]*.3];
      stroke([hip,knee,foot,[foot[0]+4,foot[1]]],ink,3);
    }
    ctx.translate(...shoulder);
    const free=wind*(1-ease(follow/.48));
    const back=!cpu&&rally==='ready'&&!shot?[19,-6]:[-11+free*26,12-free*23];
    stroke([[0,0],[(back[0]-6)*.55,back[1]*.5+5],back],accent,2.7);
    stroke([[0,0],[hip[0]-shoulder[0],hip[1]-shoulder[1]]],accent,6.6);
    oval(1+run*1.6,-10,6,6,ink,true);
    const ready=[38,-13+2*Math.sin(t*3)];
    const at=cpu?{x:(botSwing?serveX:botGoal-36),y:smash?92:75}:shot?.at||shuttle(phase);
    const goal=[(at.x-x)*dir-shoulder[0],at.y-floor-shoulder[1]+30*lift];
    if(!cpu&&!shot?.at && (rally==='out'||goal[0]<-10||Math.hypot(...goal)>65)){
      goal[0]=shot?.power?24:47;goal[1]=shot?.power?-40:-11;
    }
    const p=cpu?(rally==='out'?clamp((phase-.69)/.31,0,1):0):shot?clamp(shot.time/shot.impact,0,1):0;
    const [rx,ry]=follow>0
      ?pose([[0,...goal],[.27,47,8],[.54,23,32],[1,...ready]],follow)
      :pose([[0,...ready],[.32,10,-42],[.58,-13,-37],[.8,3,-46],[1,...goal]],p);
    const angle=Math.atan2(ry,rx),r=clamp(Math.hypot(rx,ry),18,55);
    const tip=[r*Math.cos(angle),r*Math.sin(angle)];
    // Lead with the wrist and let the racket head lag behind it overhead.
    const wristAngle=angle-ease((-ry-18)/18)*.48;
    const hand=[tip[0]-26*Math.cos(wristAngle),tip[1]-26*Math.sin(wristAngle)];
    const wr=Math.max(1,Math.hypot(...hand));
    if(wr>29){hand[0]*=29/wr;hand[1]*=29/wr}
    const elbowOffset=Math.sqrt(Math.max(0,15**2-(wr*.5)**2));
    const elbow=[hand[0]*.5-hand[1]/wr*elbowOffset,hand[1]*.5+hand[0]/wr*elbowOffset];
    stroke([[0,0],elbow,hand],ink,3);
    stroke([hand,[tip[0]-11*Math.cos(wristAngle),tip[1]-11*Math.sin(wristAngle)]],ink,1.7);
    oval(...tip,12,7.7,accent,false,wristAngle);
    ctx.restore()
  }
  const trainingScale=1.38;
  function draw(){
    const w=Math.max(1,canvas.clientWidth),h=w*185/480,scale=Math.min(devicePixelRatio||1,2);
    if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);}
    ctx.setTransform(canvas.width/480,0,0,canvas.height/185,0,0);ctx.clearRect(0,0,480,185);ctx.lineJoin=ctx.lineCap='round';
    const t=playing?Math.min(1,phase):.35;
    if(mode===0){
      stroke([[23,155],[451,155],[422,130],[52,130],[23,155]],lines,1);
      for(let i=0;i<5;i++)stroke([[235,89+i*6],[246,96+i*6]],lines,1);
      stroke([[235,146],[235,86],[246,93],[246,153]],accent,2);
      badmintonPlayer(playerX,144,1);badmintonPlayer(bot,136,-1);
      if(flash>0){ctx.globalAlpha=flash/.14;oval(contactX,contactY,16-flash*85,16-flash*85,accent);ctx.globalAlpha=1}
      const {x,y}=shuttle(t);
      ctx.save();ctx.translate(x,y);ctx.rotate(rally==='out'?(smash?-1.31:-1.83):rally==='in'?1.02:0);
      stroke([[0,0],[-5,-10],[5,-10],[0,0]],ink,1.5);stroke([[0,-1],[0,-9]],ink,1);oval(0,1,2.5,2.5,accent,true);ctx.restore();
    }else if(mode===1){
      ctx.save();ctx.translate(240,147);ctx.scale(trainingScale,trainingScale);ctx.translate(-240,-152);
      stroke([[75,152],[386,152]],lines,1);technique(playerX,152);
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
  smashButton.onclick=()=>{swingRacket(true);focusField()};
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
    if(mode===0&&key==='s'){e.preventDefault();if(!e.repeat)swingRacket(true);return}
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
