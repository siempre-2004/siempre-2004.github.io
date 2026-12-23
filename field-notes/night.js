(()=>{
 const [veil,sky]=document.querySelectorAll('#night canvas'),v=veil.getContext('2d'),s=sky.getContext('2d');
 const toggle=document.getElementById('skyToggle'),media=matchMedia('(prefers-reduced-motion: reduce)');
 let stopped=media.matches,stamp=0,t=0,raf=0,W,H,w,h,stars=[],mx=0,my=0,x=0,y=0,scroll=0;
 const {sin,cos,PI}=Math;
 function resize(){
  W=sky.clientWidth;H=sky.clientHeight;
  const d=Math.min(1.5,devicePixelRatio);
  sky.width=W*d;sky.height=H*d;s.setTransform(d,0,0,d,0,0);
  w=veil.width=Math.min(800,W);h=veil.height=Math.min(540,H);
  let seed=237;const random=()=>((seed=seed*16807%2147483647)/2147483647);
  stars=Array.from({length:Math.min(690,W*H/2300)},()=>[random(),random(),random(),random()*6.28]);
  render()
 }
 function curtain(layer){
  const g=v.createLinearGradient(0,-h*.43,0,h*.09);
  const tint=layer?'141,116,232':'67,235,186';
  for(const [a,b] of [[0,0],[.45,.08],[.72,.24],[.81,.42],[.825,.24],[.89,.045],[1,0]])g.addColorStop(a,'rgba('+tint+','+b+')');
  v.fillStyle=g;
  for(let i=-2;i<w+3;i++){
   const u=i/w,p=u*8+t*.23+layer*1.8+scroll*2.3+x*.14;
   const fold=sin(p+1.1*sin(p*.65+t*.19))+.29*sin(p*2.8+t*.29)+.12*cos(p*5.3-t*.32);
   const center=.55-.39*u+.092*fold+layer*.09+.07*sin(t*.22+scroll*4)+y*.025;
   const strength=.53+.24*sin(3*p+.8*sin(t))+.11*cos(53*p+t*.4)+.08*sin(i*1.77);
   v.globalAlpha=strength*(layer?.59:1)*(.3+.7*u);
   v.setTransform(1,0,-.18+.14*fold,.76+.19*cos(p),i,center*h);
   v.fillRect(0,-h*.43,1.35,h*.52)
  }
  v.resetTransform();v.globalAlpha=1
 }
 function render(){
  v.clearRect(0,0,w,h);curtain(1);curtain(0);
  s.clearRect(0,0,W,H);
  for(const [a,b,z,phase] of stars){
   const X=((a*(W+80)+x*24*z+t*z*1.4+W+80)%(W+80))-40;
   const Y=((b*(H+100)+y*21*z-scroll*100*z+H+100)%(H+100))-50;
   const r=.32+z*z*1.06;
   s.globalAlpha=(.4+.26*sin(t*.86+phase))*(X<W*.49?.6:1);
   s.fillStyle=z>.91?'#ffdc9d':'#c6e8ff';
   s.beginPath();s.arc(X,Y,r,0,2*PI);s.fill();
   if(z>.975){s.fillRect(X-4,Y-.35,8,.7);s.fillRect(X-.35,Y-4,.7,8)}
  }
  s.globalAlpha=1;
  const u=(t+1.05)%13/2.6;
  if(u<1){
   const X=W*(1.06-u*.63),Y=H*(.025+.37*u*u),dx=W*.13,dy=H*.154*u;
   const tail=s.createLinearGradient(X,Y,X+dx,Y-dy);
   tail.addColorStop(0,'#fff3ca');tail.addColorStop(1,'#e8f8ff00');
   s.globalAlpha=sin(PI*u);s.strokeStyle=tail;s.lineWidth=1.3;s.beginPath();s.moveTo(X,Y);s.quadraticCurveTo(X+dx*.5,Y-dy*.5,X+dx,Y-dy+H*.016);s.stroke();
   s.fillStyle='#fff5d9';s.beginPath();s.arc(X,Y,1.65,0,PI*2);s.fill();s.globalAlpha=1
  }
 }
 function tick(now){
  if(now-stamp>=49){
   t+=Math.min(.1,(now-stamp)/1000);stamp=now;
   x+=(mx-x)*.115;y+=(my-y)*.115;scroll+=(scrollY/Math.max(H,1)-scroll)*.14;render()
  }
  raf=requestAnimationFrame(tick)
 }
 function label(){
  const en=document.documentElement.lang==='en';
  toggle.title=stopped?(en?'Play sky animation':'播放夜空动画'):(en?'Pause sky animation':'暂停夜空动画');
  toggle.setAttribute('aria-label',toggle.title);
  toggle.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="'+(stopped?'M4 2L14 8L4 14Z':'M4 2h2v12H4zM10 2h2v12h-2z')+'"/></svg>'
 }
 function sync(){cancelAnimationFrame(raf);label();stamp=performance.now();if(!stopped&&!document.hidden)raf=requestAnimationFrame(tick)}
 toggle.onclick=()=>{stopped=!stopped;sync()};
 new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 media.addEventListener('change',()=>{stopped=media.matches;sync()});
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/W*2-1;my=e.clientY/H*2-1}},{passive:true});
 new ResizeObserver(resize).observe(sky);resize();sync()
})();