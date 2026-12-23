(()=>{
 const field=document.querySelector('.ambient canvas'),weave=document.getElementById('weave');
 const c=field.getContext('2d'),g=weave.getContext('2d');
 let W,H,w,h,t=0,last=0,id,pulse=-5,phase=0,seed=1,u=.5,v=.3,dx=.5,dy=.3;
 const palette=['#e4bd7b','#e8d69e','#e3e8ad','#b3d98d','#8cd0a1','#6dbaac','#90bfbd','#93afcd'];
 let lanes=[];
 function pattern(){
  let a=[6,1,4,7,0,3,5,2].map(x=>(x+seed)%8);
  lanes=[a.slice()];
  for(let k=0;k<8;k++){
   for(let i=k%2;i<7;i+=2)if(a[i]>a[i+1])[a[i],a[i+1]]=[a[i+1],a[i]];
   lanes.push(a.slice())
  }
 }
 function fit(canvas,ctx){
  const a=canvas.clientWidth,b=canvas.clientHeight,d=Math.min(1.65,devicePixelRatio);
  canvas.width=a*d;canvas.height=b*d;ctx.setTransform(d,0,0,d,0,0);return [a,b]
 }
 function resize(){[W,H]=fit(field,c);[w,h]=fit(weave,g);render()}
 function sort(){
  g.clearRect(0,0,w,h);
  const step=(w-38)/8,y=(j,n)=>(lanes[j].indexOf(n)+.5)*h/8;
  const pos=Math.min(7.999,phase);
  for(let n=0;n<8;n++){
   g.strokeStyle=g.fillStyle=palette[n];g.lineWidth=1.25;g.beginPath();g.moveTo(18,y(0,n));
   for(let j=0;j<8;j++){
    const x=18+step*(j+.5);
    g.bezierCurveTo(x,y(j,n),x,y(j+1,n),x+step/2,y(j+1,n))
   }
   g.globalAlpha=.33;g.stroke();g.globalAlpha=.94;
   g.font='11px monospace';g.fillText(String(n+1),2,y(0,n)+4);
   const j=Math.floor(pos),f=pos-j,b=f*f*(3-2*f);
   const X=18+step*(j+1.5*f-1.5*f*f+f*f*f),Y=y(j,n)*(1-b)+y(j+1,n)*b;
   g.beginPath();g.arc(X,Y,3,0,Math.PI*2);g.fill();
   g.globalAlpha=.17;g.beginPath();g.arc(X,Y,6,0,Math.PI*2);g.fill()
  }
 }
 function render(){
  sort();c.clearRect(0,0,W,H);
  const gap=W<700?36:44;
  c.lineWidth=.85;
  const above=[];for(let j=-2;j<H/gap+3;j++){
   let old;
   for(let i=-1;i<W/gap+2;i++){
    const X=i*gap,Y=j*gap;
    const dist=Math.hypot(X-u*W,Y-v*H),wave=Math.exp(-Math.pow((dist-(t-pulse)*410)/68,2));
    const lift=8*Math.sin(i*.44+t*.48+j*.18)+5*Math.cos(j*.56-t*.6)+wave*24+30*Math.exp(-dist*dist/26000);
    const x=X+lift*.44,y=Y-lift;
    if(old){
     c.strokeStyle='#91bc99';c.globalAlpha=.065+wave*.26;c.beginPath();c.moveTo(...old);c.lineTo(x,y);if(above[i])c.lineTo(...above[i]);c.stroke();
     const scan=(t*.19+j*.274)%1;
     if(scan*W>=old[0]&&scan*W<x){
      c.fillStyle=j%3?'#cdecac':'#f8c479';c.globalAlpha=.55;
      c.fillRect(scan*W,y-1,4,2)
     }
    }
    c.globalAlpha=.18+.52*wave;c.fillStyle='#c4e9ae';c.fillRect(x-1,y-1,2,2);above[i]=old=[x,y]
   }
  }
 }
 function tick(now){
  if(now-last>=48){
   const dt=Math.min(.1,(now-last)/1000);last=now;t+=dt;phase+=dt*1.48;
   if(phase>=9){phase=0;seed=(seed+3)%8;pattern()}
   u+=(dx-u)*.1;v+=(dy-v)*.1;render()
  }id=requestAnimationFrame(tick)
 }
 function sync(){cancelAnimationFrame(id);if(!document.hidden&&!document.body.classList.contains('bg-static'))id=requestAnimationFrame(tick)}
 function route(){seed=(Number(location.hash.split('-')[1])||1)%8;phase=0;pattern();render()}
 window.addEventListener('pointermove',e=>{dx=e.clientX/W;dy=e.clientY/H},{passive:true});
 window.addEventListener('hashchange',route);
 window.addEventListener('study-step',e=>{pulse=t;phase=e.detail%8});
 new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
 document.addEventListener('visibilitychange',sync);window.addEventListener('resize',resize);
 pattern();resize();route();sync()
})();