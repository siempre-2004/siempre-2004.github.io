'use strict';
(()=>{
 const section=document.querySelector('.observatory'),stage=document.getElementById('observatory-stage');
 const canvas=document.getElementById('cover-model'),toggle=document.getElementById('cover-motion');
 const ctx=canvas.getContext('2d'),pref=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
 const en=document.documentElement.lang==='en',t=(a,b)=>en?b:a;
 document.getElementById('site-seal').textContent=t('观象 · 推演','THE OBSERVATORY');
 document.getElementById('stage-caption').textContent=fine.matches?t('悬停转视角 · 下方可动手切开','Hover to turn · Slice it in the lab below'):t('曲面与它的剖面','A surface and its section');
 stage.setAttribute('aria-label',t('浮空曲面的预览，金色线是截面','Floating preview of the surface with a gold cross-section'));
 if(!ctx){toggle.hidden=true;return;}
 let stopped=false,visible=false,frame=0,last=0,phase=0,yaw=-.66,pitch=.55,desiredX=0,desiredY=0,hover=false;
 let width=640,height=330,dpr=1;
 const W=640,H=330;
 const h=(x,y)=>(x*x+x*y+y*y)*.245;
 const node=(x,y)=>[x,y,h(x,y)];
 const n=20,bound=2.15,d=2*bound/n,cells=[];
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const x=-bound+i*d,y=-bound+j*d, center=node(x+d/2,y+d/2);
  const pts=[node(x,y),node(x+d,y),node(x+d,y+d),node(x,y+d)];
  const lum=Math.max(25,Math.min(54,33+center[2]*5.2+(x-y)*2));
  cells.push({center,pts,fill:'hsl('+(160+center[2]*2)+' 39% '+lum+'%)'});
 }
 function camera(a,b){
  const c=Math.cos(a),s=Math.sin(a),e=Math.cos(b),f=Math.sin(b);
  return ([x,y,z])=>{const X=c*x-s*y,J=s*x+c*y,Z=e*J+f*z;const k=13/(13+Z);return [W*.5+X*k*49,H*.55+(f*J-e*z)*k*46,Z];};
 }
 function path(p,vertices){ctx.beginPath();vertices.forEach((v,i)=>{const [x,y]=p(v);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);});}
 function draw(){
  ctx.setTransform(width/W*dpr,0,0,height/H*dpr,0,0);
  ctx.clearRect(0,0,W,H);
  const p=camera(yaw,pitch),z=-.95;
  ctx.lineWidth=.7;ctx.strokeStyle='#95c4b14b';
  for(let i=-2.7;i<=2.701;i+=.45){
   path(p,[[-2.7,i,z],[2.7,i,z]]);ctx.stroke();
   path(p,[[i,-2.7,z],[i,2.7,z]]);ctx.stroke();
  }
  const ordered=cells.map(c=>[p(c.center)[2],c]).sort((a,b)=>b[0]-a[0]);
  ctx.lineWidth=.55;ctx.strokeStyle='#bae9b947';
  for(const [_,c] of ordered){path(p,c.pts);ctx.closePath();ctx.fillStyle=c.fill;ctx.fill();ctx.stroke();}
  const k=.65,xx=.83, vline=Array.from({length:45},(_,i)=>node(-bound+i/44*bound*2,k));
  path(p,[...vline,...vline.slice().reverse().map(([x,y])=>[x,y,z])]);ctx.closePath();ctx.fillStyle='#e8ba7039';ctx.fill();
  path(p,vline);ctx.strokeStyle='#ffe0a1';ctx.lineWidth=2.7;ctx.shadowColor='#ffc87690';ctx.shadowBlur=7;ctx.stroke();ctx.shadowBlur=0;
  const slope=(2*xx+k)*.245,zy=h(xx,k);
  path(p,[[xx-.53,k,zy-.53*slope],[xx+.53,k,zy+.53*slope]]);ctx.strokeStyle='#f5a996';ctx.lineWidth=2.9;ctx.stroke();
  const [cx,cy]=p([xx,k,zy]);ctx.beginPath();ctx.arc(cx,cy,5.9,0,Math.PI*2);ctx.fillStyle='#ffe3bc';ctx.shadowColor='#f3a266';ctx.shadowBlur=13;ctx.fill();ctx.shadowBlur=0;
 }
 function resize(){
  width=canvas.clientWidth||640;height=canvas.clientHeight||330;dpr=Math.min(devicePixelRatio||1,1.65);
  canvas.width=Math.max(1,Math.round(width*dpr));canvas.height=Math.max(1,Math.round(height*dpr));draw();
 }
 function loop(now){
  frame=0;
  if(stopped||pref.matches||!visible||document.hidden)return;
  frame=requestAnimationFrame(loop);
  if(last&&now-last<48)return;
  const dt=last?Math.min(100,now-last):0;last=now;
  phase+=dt*.00021;
  const ty=-.66+(hover?desiredX*.49:Math.sin(phase)*.36),
        tp=.55+(hover?desiredY*.19:Math.cos(phase*.78)*.071);
  yaw+=(ty-yaw)*.19;pitch+=(tp-pitch)*.17;
  draw();
 }
 function update(){
  cancelAnimationFrame(frame);frame=0;last=0;
  const off=stopped||pref.matches;
  section.dataset.motion=off?'off':'on';
  toggle.hidden=pref.matches;
  toggle.setAttribute('aria-pressed',String(stopped));
  toggle.textContent=stopped?t('播放首屏动效','Play cover motion'):t('暂停首屏动效','Pause cover motion');
  if(off){stage.style.removeProperty('--tilt-x');stage.style.removeProperty('--tilt-y');}
  if(!off&&visible&&!document.hidden)frame=requestAnimationFrame(loop);
 }
 stage.addEventListener('pointermove',e=>{
  if(stopped||pref.matches||!fine.matches||e.pointerType==='touch')return;
  const r=stage.getBoundingClientRect();desiredX=(e.clientX-r.left)/r.width*2-1;desiredY=(e.clientY-r.top)/r.height*2-1;
  hover=true;stage.style.setProperty('--tilt-x',(-desiredY*7)+'deg');stage.style.setProperty('--tilt-y',(desiredX*10)+'deg');
 });
 stage.addEventListener('pointerleave',()=>{hover=false;stage.style.removeProperty('--tilt-x');stage.style.removeProperty('--tilt-y');});
 toggle.addEventListener('click',()=>{stopped=!stopped;update();});
 pref.addEventListener('change',update);document.addEventListener('visibilitychange',update);
 new ResizeObserver(resize).observe(canvas);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update();},{threshold:.03}).observe(stage);
 const lab=document.getElementById('lab');let reveal;
 document.addEventListener('click',e=>{if(!e.target.closest('.chapter,.track-link,.intro-links a,.lesson-next a'))return;
  lab.removeAttribute('data-entering');cancelAnimationFrame(reveal);reveal=requestAnimationFrame(()=>{lab.dataset.entering='yes';});
 });
 resize();update();
})();
