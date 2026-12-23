// Shared visual geometry for the portfolio preview and the playable demo.
const SentinelArt = (() => {
 const cx=540, cy=300, muzzle=76;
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
 // Cache a tilted dust lane and two spiral arms once per page.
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

 function painter(c) {
  function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  function glow(x,y,r,color){
   const grad=c.createRadialGradient(x,y,0,x,y,r);
   grad.addColorStop(0,color);grad.addColorStop(1,'transparent');dot(x,y,r,grad)
  }
  function sky(t,opacity=1){
  galaxy??=starfield();
  c.save();c.globalAlpha=opacity;c.translate(cx,cy);c.rotate(.12*Math.sin(t*.09));c.drawImage(galaxy,-720,-540);c.restore();
  for(let i=1;i<56;i++){
   const x=i*211%1080,y=i*i*43%720-60;
   c.globalAlpha=opacity*(.5+.39*Math.sin(t*1.44+i));
   dot(x,y,1.8,'#efe4cf');if(i%6===0){c.fillRect(x-5,y-.5,10,1);c.fillRect(x-.5,y-5,1,10)}
  }c.globalAlpha=1;
  }
  function turret(spin,angle,speed,barrels=[0],flash=0,plasma=false) {
  glow(cx,cy,149,'#ed8d3044');
  c.save();c.translate(cx,cy);
  c.save();c.rotate(spin);c.drawImage(core,-54,-54,108,108);c.restore();
  c.save();c.rotate(angle);
  c.save();c.shadowColor='#3fffff';c.shadowBlur=12;c.lineWidth=3;c.strokeStyle='#74fff9';
  c.beginPath();c.arc(0,0,55,-.49,.49);c.stroke();
  c.lineWidth=1;c.strokeStyle='#fff';c.setLineDash([1,3]);c.beginPath();c.arc(0,0,51,-.55,.55);c.stroke();
  c.restore();
  for(let j=1;j<(speed?29:7);j++)dot(55*Math.cos(-.46-j*.036),55*Math.sin(-.46-j*.036),2-j*.06,'#69efffaa');
  for(const side of barrels){
  c.save();c.translate(0,side);
  const sight=c.createLinearGradient(muzzle,0,218,0);
  sight.addColorStop(0,'#ffd472b0');sight.addColorStop(1,'#ffc15800');
  c.fillStyle=sight;c.beginPath();c.moveTo(muzzle,-1.5);c.lineTo(218,0);c.lineTo(muzzle,1.5);c.fill();
  c.fillStyle='#693514';c.strokeStyle='#ffcb59';c.lineWidth=1.5;
  c.beginPath();c.moveTo(42,-8);c.lineTo(54,-8);c.lineTo(61,-4);c.lineTo(muzzle,-4);
  c.lineTo(muzzle,4);c.lineTo(61,4);c.lineTo(54,8);c.lineTo(42,8);c.closePath();c.fill();c.stroke();
  c.fillStyle='#ffdc79';c.fillRect(48,-2,muzzle-48,4);c.fillRect(muzzle-4,-6,4,12);
  c.fillStyle=plasma?'#68fffb':'#fffbd7';c.fillRect(muzzle-2,-4,2,8);dot(48,0,3,'#fffbd7');
  if(flash>0){
    glow(muzzle,0,25*flash,plasma?'#70fff6cc':'#fff4a7db');
    dot(muzzle,0,4*flash,'#fffbe6');
  }
  c.restore();
  }
  c.restore();c.restore();
  }
  function round(x,y,dx,dy,age,plasma=false){
    const tail=Math.min(plasma?44:30,age*680);
    c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
    glow(0,0,plasma?17:14,plasma?'#68fdf8a1':'#ffb83d99');
    c.fillStyle=plasma?'#6ffef6bb':'#ffce65ab';c.beginPath();c.moveTo(-tail,0);
    c.lineTo(0,-3);c.lineTo(0,3);c.fill();
    dot(0,0,plasma?4:3.6,plasma?'#eaffff':'#ffefa2');c.restore();
  }
  return {sky,turret,round,dot,glow};
 }
 return {cx,cy,muzzle,painter};
})();
