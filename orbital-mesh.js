(()=>{
 const home=document.querySelector('#home'),charts=home.querySelectorAll('.song-chart'),portrait=document.querySelector('#portrait-talk'),motion=matchMedia('(prefers-reduced-motion:reduce)'),ambient=document.querySelector('#ambient');
 let cover,canvas,ctx,visible=false,raf,last=0,time=0,hover=false;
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
  canvas=document.createElement('canvas');canvas.className='orbit-preview';canvas.setAttribute('aria-hidden','true');el.append(canvas);
  ctx=canvas.getContext('2d');io.observe(el);resize();
  el.onpointerenter=()=>{hover=true};
  el.onpointerleave=()=>{hover=false}
 }
 const core=document.createElement('canvas');core.width=core.height=216;
 const g=core.getContext('2d');g.translate(108,108);g.scale(2,2);
 const ring=(i,r,n=6)=>[Math.sin(i*2*Math.PI/n)*r,-Math.cos(i*2*Math.PI/n)*r];
 function facet(a,b,d,fill){g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...d);g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle='#582810';g.lineWidth=1;g.stroke()}
 for(let i=0;i<6;i++){
 const a=ring(i,25),b=ring(i+1,25),d=ring(i+.5,47),e=ring(i,47);
 facet([0,0],a,b,i%2?'#fff6af':'#fffbd4');facet(a,b,d,'#9d4516');
 facet(a,d,e,i%2?'#ffe065':'#fff49c');facet(a,e,ring(i-.5,47),'#ffce50');
 for(let j=1;j<6;j++){g.beginPath();g.arc((a[0]+b[0])*.5+(d[0]-(a[0]+b[0])*.5)*j/6,(a[1]+b[1])*.5+(d[1]-(a[1]+b[1])*.5)*j/6,1.4,0,7);g.fillStyle='#ffb44d';g.fill()}
 }
 // Cache a tilted dust lane and two spiral arms behind the playable cover.
 let galaxy;
 function starfield(){
  const layer=document.createElement('canvas');layer.width=1440;layer.height=1080;
  const brush=layer.getContext('2d');brush.translate(720,540);brush.rotate(-.44);
  let seed=243;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const colors=['#b5cef6','#fff5d7','#81a4c5','#ead7fb'];
  for(let i=0;i<4900;i++){
   const r=rand()*780,angle=r*.0049+(i%2)*Math.PI+(rand()+rand()-1)*.84;
   const x=i<900?(rand()-.5)*1680:r*Math.cos(angle);
   const y=i<900?(rand()-.5)*1540:r*.47*Math.sin(angle)+(rand()+rand()-1)*85;
   if(i%38===0){
    const mist=brush.createRadialGradient(x,y,0,x,y,140);
    mist.addColorStop(0,i%4?'#6071ba15':'#90558810');mist.addColorStop(1,'transparent');
    brush.fillStyle=mist;brush.fillRect(x-140,y-140,280,280)
   }
   brush.fillStyle=colors[i%4];brush.globalAlpha=.19+.68*rand();const size=.65+2.2*rand()**6;
   brush.fillRect(x,y,size,size);brush.globalAlpha=1
  }
  return layer
 }
 let orbit=0;
 function draw(){
  if(!canvas.width||!canvas.height)return;
  const c=ctx,t=orbit,spin=t*.62,angle=t*1.13+1.4,speed=hover;
  c.save();c.scale(canvas.width/1080,canvas.height/720);
  c.fillStyle='#070710';c.fillRect(0,0,1080,720);c.translate(0,60);
   function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
   function glow(x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');dot(x,y,r,g)}
  galaxy??=starfield();
  c.save();c.translate(540,300);c.rotate(.12*Math.sin(t*.09));c.drawImage(galaxy,-720,-540);c.restore();
  for(let i=1;i<56;i++){
   const x=i*211%1080,y=i*i*43%720-60;
   c.globalAlpha=.5+.39*Math.sin(t*1.44+i);
   dot(x,y,1.8,'#efe4cf');if(i%6===0){c.fillRect(x-5,y-.5,10,1);c.fillRect(x-.5,y-5,1,10)}
  }c.globalAlpha=1;
  c.save();c.translate(540,300);c.scale(1.27,1.27);c.translate(-540,-300);
   glow(540,300,149,'#ed8d3044');
 c.save();c.translate(540,300);c.rotate(spin);c.drawImage(core,-54,-54,108,108);
 c.strokeStyle='#cb813c';c.beginPath();c.moveTo(0,-46);c.lineTo(0,-98);c.stroke();
 c.rotate(angle-spin);c.shadowColor='#3fffff';c.shadowBlur=16;c.lineWidth=3;c.strokeStyle='#74fff9';c.beginPath();c.arc(0,0,55,-.49,.49);c.stroke();
 c.lineWidth=1;c.strokeStyle='#fff';c.setLineDash([1,3]);c.beginPath();c.arc(0,0,51,-.55,.55);c.stroke();
 c.restore();
 for(let j=1;j<(speed?29:7);j++)dot(55*Math.cos(angle-.46-j*.036)+540,55*Math.sin(angle-.46-j*.036)+300,2-j*.06,'#69efffaa');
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