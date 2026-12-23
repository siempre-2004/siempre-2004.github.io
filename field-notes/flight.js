(()=>{
 const canvas=document.querySelector('#flight'),ctx=canvas.getContext('2d');
 if(!ctx||!window.landRings)return;
 const pi=Math.PI,rad=pi/180,cos=Math.cos,sin=Math.sin;
 const vec=([lon,lat])=>[cos(lat*rad)*sin(lon*rad),-sin(lat*rad),cos(lat*rad)*cos(lon*rad)];
 const shore=landRings.flatMap(p=>p.rings.map(r=>r.map(vec))),grid=[];
 for(let i=-75;i<=75;i+=15)grid.push(Array.from({length:181},(_,j)=>vec([j*2,i])));
 for(let i=0;i<360;i+=15)grid.push(Array.from({length:91},(_,j)=>vec([i,j*2-90])));
 let w,h,r,time=0,last=0,raf=0,visible=false;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 function draw(){
  ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(w*.5,h*.5);ctx.rotate(-.19);
  const lon=1.22+time*.057,a=cos(lon),b=sin(lon),c=cos(.54),d=sin(.54);
  function trace(lines,col,width){
   ctx.beginPath();
   for(const line of lines){
    let pen=false;
    for(const [x,y,z] of line){
     const v=z*a+x*b;
     if(v*c-y*d<0){pen=false;continue}
     const X=r*(x*a-z*b),Y=r*(y*c+v*d);
     if(pen)ctx.lineTo(X,Y);else ctx.moveTo(X,Y);
     pen=true
    }
   }
   ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke()
  }
  const sea=ctx.createRadialGradient(-r*.42,-r*.5,1,0,0,r);
  sea.addColorStop(0,'#366470');sea.addColorStop(.8,'#183947');sea.addColorStop(1,'#102732');
  ctx.beginPath();ctx.arc(0,0,r,0,pi*2);ctx.fillStyle=sea;ctx.fill();
  ctx.strokeStyle='#a9d3ca88';ctx.lineWidth=1;ctx.stroke();
  trace(grid,'#aed1cd44',.65);trace(shore,'#c2ddd2cc',1.1);
  ctx.rotate(-.22);
  const rx=r*1.32,ry=r*.49;
  const end=2.55-time*.27,theta=end%(pi*2);
  function arc(start,stop,color,width){
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
   ctx.ellipse(0,0,rx,ry,0,start,stop);ctx.stroke()
  }
  ctx.setLineDash([3,6]);arc(0,2*pi,'#f7d09480',1);ctx.setLineDash([]);
  for(let i=0;i<30;i++)arc(theta+i*.029,theta+(i+1)*.029,'rgba(255,217,151,'+(.95-i*.03)+')',1.6);
  ctx.translate(rx*cos(theta),ry*sin(theta));ctx.rotate(Math.atan2(-ry*cos(theta),rx*sin(theta)));
  const k=Math.min(1.15,r/145);ctx.scale(k,k);
  ctx.fillStyle='#fff0cd';ctx.shadowColor='#f7bc6f';ctx.shadowBlur=8;
  ctx.fill(new Path2D('M18 0 Q17 -2 11 -2 L4 -2 -5 -15 -8 -15 -4 -2 -12 -1.5 -16 -6 -18 -6 -16 0 -18 6 -16 6 -12 1.5 -4 2 -8 15 -5 15 4 2 11 2 Q17 2 18 0Z'));
  ctx.restore()
 }
 function size(){
  w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
  const scale=Math.min(devicePixelRatio,2);canvas.width=w*scale;canvas.height=h*scale;
  ctx.setTransform(scale,0,0,scale,0,0);r=Math.min(w*.348,h*.415);draw()
 }
 function tick(now){
  if(now-last>=48){time+=Math.min(.1,(now-last)/1000);last=now;draw()}
  raf=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(raf);
  if(visible&&!document.hidden&&!motion.matches){last=performance.now();raf=requestAnimationFrame(tick)}
 }
 new ResizeObserver(size).observe(canvas);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
 document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync);
 size()
})();