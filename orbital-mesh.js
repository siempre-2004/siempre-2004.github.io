(()=>{
 const home=document.querySelector('#home'),charts=home.querySelectorAll('.song-chart'),portrait=document.querySelector('#portrait-talk'),motion=matchMedia('(prefers-reduced-motion:reduce)'),ambient=document.querySelector('#ambient');
 let cover,canvas,ctx,visible=false,raf,last=0,time=0,hover=false;
 function avoid(){
  const box=portrait.getBoundingClientRect(),star=charts[1].getBoundingClientRect();
  const x=star.left+.5625*star.width,y=star.top+.483*star.height;
  home.classList.toggle('under-portrait',box.top<y+110&&box.bottom>y-110&&box.left<x+140&&box.right>x-140)
 }
 function resize(){
  avoid();if(!canvas||!visible)return;
  canvas.width=Math.min(1050,cover.clientWidth*1.6);canvas.height=canvas.width*cover.clientHeight/Math.max(1,cover.clientWidth);draw()
 }
 const io=new IntersectionObserver(entries=>{for(const e of entries)if(e.target===cover){visible=e.isIntersecting;if(visible)resize()}});
 function mount(){
  const el=home.querySelector('[data-project="mini"] .project-image');
  if(cover===el&&canvas?.isConnected)return;
  io.disconnect();visible=false;hover=false;cover=el;canvas=null;if(!el)return;
  canvas=document.createElement('canvas');canvas.className='orbit-preview';canvas.setAttribute('aria-hidden','true');el.append(canvas);
  ctx=canvas.getContext('2d');art=null;io.observe(el);
  el.onpointerenter=()=>{hover=true};
  el.onpointerleave=()=>{hover=false}
 }
 let orbit=0,art;
 const headingAt=t=>t*1.13+1.4, {muzzle}=SentinelArt;
 function draw(){
  if(!canvas.width||!canvas.height)return;
  art??=SentinelArt.painter(ctx);
  const c=ctx,t=orbit,spin=t*.62,angle=headingAt(t);
  const {dot,glow}=art;
  c.save();c.scale(canvas.width/1080,canvas.height/720);
  c.fillStyle='#070710';c.fillRect(0,0,1080,720);c.translate(0,60);
  art.sky(t);
  c.save();c.translate(540,300);c.scale(1.27,1.27);c.translate(-540,-300);
  const fired=Math.floor(t/.82)*.82,age=t-fired;
  art.turret(spin,angle,hover,[0],Math.max(0,1-age/.09));
  if(age<.56){
    const d=muzzle+age*470, dx=Math.cos(headingAt(fired)),dy=Math.sin(headingAt(fired));
    c.save();c.globalAlpha=Math.min(1,(.56-age)/.2);
    art.round(540+dx*d,300+dy*d,dx,dy,age);c.restore();
  }
  c.restore();
  const colors=['#a060ff','#c8ef3c','#9850f9','#cbfa43','#ff5033','#ff9f32'];
  colors.forEach((color,i)=>{
    const theta=i*Math.PI/3+t*(i===5?.34:.24);
    const radius=277+56*Math.sin(t*.71+i*3);
    const X=540+radius*1.27*Math.cos(theta),Y=300+radius*.87*Math.sin(theta);
    glow(X,Y,64,color+'66');
    c.save();c.translate(X,Y);c.rotate(theta+Math.PI/2);c.shadowBlur=12;c.shadowColor=color;
    if(i===5){
     c.fillStyle='#b69042';c.beginPath();c.moveTo(45,0);c.lineTo(-17,15);c.lineTo(-17,-15);c.fill();
     dot(-18,0,12,'#dc641e');
     for(let k=0;k<40;k++){
      const age=(t*1.4+k*.618)%1;
      dot(-28-age*93,Math.sin(k*39+age*3)*(9+age*17),3.8*(1-age),'#ffc259')
     }
    }else{
     dot(0,0,15,color);c.lineWidth=1.6;c.strokeStyle='#78ded9';c.beginPath();c.arc(0,0,23,2.58,3.71);c.stroke();
     for(let k=0;k<7;k++)dot(-28-k*5,k*k*.046,1.5-k*.14,'#fdf2be88')
    }
    c.restore()
  });c.restore()
 }
 function tick(now){
  if(now-last>=50){
   const dt=Math.min(.09,(now-last)/1000);time+=dt;orbit+=dt*(hover?2:1);last=now;
   const move='translate('+(-4+5*Math.sin(time*.13))+'%,'+6*Math.cos(time*.17)+'%) rotate('+8*Math.sin(time*.1)+'deg)';
   for(const el of charts)el.style.transform=move;
   if(visible&&canvas)draw();if(nearPortrait&&Math.floor(time*3)!==Math.floor((time-.05)*3))avoid()
  }
  raf=requestAnimationFrame(tick)
 }
 function sync(){cancelAnimationFrame(raf);if(!document.hidden&&!motion.matches&&ambient?.dataset.motion!=='paused')raf=requestAnimationFrame(tick)}
 new MutationObserver(mount).observe(document.querySelector('#work'),{childList:true,subtree:true});
 if(ambient)new MutationObserver(sync).observe(ambient,{attributes:true,attributeFilter:['data-motion']});
 // The portrait only needs collision checks while it is near the fixed star.
 let nearPortrait=false,queued=0;
 const games=document.getElementById('featured-games');
 if(games)new IntersectionObserver(([e])=>home.classList.toggle('reading-games',e.isIntersecting),
   {rootMargin:'-12% 0px -28%'}).observe(games);
 new IntersectionObserver(([entry])=>{nearPortrait=entry.isIntersecting;avoid()}, {rootMargin:'150px'}).observe(portrait);
 function onScroll(){if(nearPortrait&&!queued)queued=requestAnimationFrame(()=>{queued=0;avoid()})}
 addEventListener('resize',resize);addEventListener('scroll',onScroll,{passive:true});document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync);
 mount();avoid();sync()
})();
