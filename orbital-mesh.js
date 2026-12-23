(()=>{
 const home=document.querySelector('#home'),charts=home.querySelectorAll('.song-chart'),portrait=document.querySelector('#portrait-talk'),motion=matchMedia('(prefers-reduced-motion:reduce)'),ambient=document.querySelector('#ambient');
 let cover,canvas,ctx,visible=false,raf,last=0,time=0,px=.5,py=.5,hover=false;
 function avoid(){
  const box=portrait.getBoundingClientRect(),star=charts[1].getBoundingClientRect();
  const x=star.left+.5625*star.width,y=star.top+.483*star.height;
  home.classList.toggle('under-portrait',box.top<y+110&&box.bottom>y-110&&box.left<x+140&&box.right>x-140)
 }
 function resize(){
  avoid();if(!canvas)return;
  canvas.width=Math.min(1050,cover.clientWidth*1.6);canvas.height=canvas.width*cover.clientHeight/Math.max(1,cover.clientWidth);draw()
 }
 const io=new IntersectionObserver(entries=>{for(const e of entries)if(e.target===cover)visible=e.isIntersecting});
 function mount(){
  const el=home.querySelector('[data-project="mini"] .project-image');
  if(cover===el&&canvas?.isConnected)return;
  io.disconnect();visible=false;hover=false;cover=el;canvas=null;if(!el)return;
  canvas=document.createElement('canvas');canvas.className='orbit-net';canvas.setAttribute('aria-hidden','true');el.append(canvas);
  ctx=canvas.getContext('2d');io.observe(el);resize();
  el.onpointermove=e=>{const b=el.getBoundingClientRect();px=(e.clientX-b.left)/b.width;py=(e.clientY-b.top)/b.height;hover=true};
  el.onpointerleave=()=>{hover=false}
 }
 function draw(){
  const w=canvas.width,h=canvas.height,c=ctx;
  c.clearRect(0,0,w,h);c.lineWidth=w/1060;
  let prev;
  for(let j=-1;j<=13;j++){
   const row=[];
   for(let i=-1;i<=19;i++){
    let x=(i+(j&1)*.5)/18,y=j/12;
    const r=Math.hypot((x-.5)*1.5,y-.5),d=Math.hypot((x-px)*1.5,y-py);
    const bend=.035*Math.sin(19*r-2*time)+(hover?.11*Math.exp(-d*d*23):0);
    x+=(x-.5)*bend;y+=(y-.5)*bend+.019*Math.cos(i*.6+time);
    const X=x*w,Y=y*h,glint=Math.pow(Math.max(0,Math.cos(16*r-2*time)),8);
    row.push([X,Y]);if(!prev||i<0)continue;
    c.globalAlpha=Math.min(1,Math.max(0,(r-.078)*6))*(.105+.34*glint+(hover?.32*Math.exp(-d*d*24):0));
    c.strokeStyle=glint>.64?'#ffda88':'#95d6cc';c.beginPath();
    for(const pt of [row[i],prev[i+1],prev[i+(j&1?2:0)]])if(pt){c.moveTo(X,Y);c.lineTo(...pt)}
    c.stroke();c.fillStyle='#ffe9b2';c.fillRect(X-1,Y-1,2,2)
   }prev=row
  }
 }
 function tick(now){
  if(now-last>=50){
   time+=Math.min(.09,(now-last)/1000);last=now;
   const move='translate('+(-4+5*Math.sin(time*.13))+'%,'+6*Math.cos(time*.17)+'%) rotate('+8*Math.sin(time*.1)+'deg)';
   for(const el of charts)el.style.transform=move;
   if(visible&&canvas)draw();if(Math.floor(time*3)!==Math.floor((time-.05)*3))avoid()
  }
  raf=requestAnimationFrame(tick)
 }
 function sync(){cancelAnimationFrame(raf);if(!document.hidden&&!motion.matches&&ambient?.dataset.motion!=='paused')raf=requestAnimationFrame(tick)}
 new MutationObserver(mount).observe(document.querySelector('#work'),{childList:true,subtree:true});
 if(ambient)new MutationObserver(sync).observe(ambient,{attributes:true,attributeFilter:['data-motion']});
 addEventListener('resize',resize);addEventListener('scroll',avoid,{passive:true});document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync);
 mount();avoid();sync()
})();