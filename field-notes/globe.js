'use strict';
window.makeTravelGlobe=(canvas,onSelect)=>{
 const ctx=canvas.getContext('2d');if(!ctx||!window.landRings)return null;
 const rad=Math.PI/180, PI2=2*Math.PI, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const wrap=n=>((n+180)%360+360)%360-180, reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const coords=(lon,lat)=>{const l=lon*rad,b=lat*rad;return [Math.cos(b)*Math.cos(l),Math.cos(b)*Math.sin(l),Math.sin(b)];};
 const mask=document.createElement('canvas');mask.width=1440;mask.height=720;
 const mc=mask.getContext('2d',{willReadFrequently:true});if(!mc)return null;
 mc.fillStyle='#fff';
 for(const poly of window.landRings){
  mc.beginPath();
  for(const ring of poly.rings){
   ring.forEach(([lon,lat],i)=>mc[i?'lineTo':'moveTo']((lon+180)*4,(90-lat)*4));
   mc.closePath();
  }
  mc.fill('evenodd');
 }
 const pixels=mc.getImageData(0,0,1440,720).data, dots=[], rings=[];
 for(let i=0,lat=-87;lat<=87;i++,lat=-87+i*1.35){
  const interval=360/Math.max(9,Math.round(360*Math.cos(lat*rad)/1.35));
  for(let lon=-180+(i%2)*interval/2;lon<180;lon+=interval){
   if(pixels[(Math.floor((90-lat)*4)*1440+Math.floor((lon+180)*4))*4+3]>130)dots.push(coords(lon,lat));
  }
 }
 for(let lat=-75;lat<=75;lat+=15)rings.push(Array.from({length:121},(_,i)=>coords(-180+3*i,lat)));
 for(let lon=-180;lon<180;lon+=15)rings.push(Array.from({length:61},(_,i)=>coords(lon,-90+3*i)));
 let lon=5,lat=24,scale=1,zoomTarget=1,toLon=lon,toLat=lat,all=[],active=null,frame=0,drag=null,visible=[],language='zh';
 let radius=1;
 const invalidate=()=>{if(!frame)frame=requestAnimationFrame(render)};
 function aim(a,b,z=zoomTarget){
  toLon=lon+wrap(a-lon);toLat=clamp(b,-82,82);zoomTarget=clamp(z,.86,3.6);
  if(reduce.matches){lon=toLon;lat=toLat;scale=zoomTarget;}
  invalidate();
 }
 const zoom=f=>aim(toLon,toLat,zoomTarget*f);
 function render(){
  frame=0;
  if(canvas.hidden)return;
  const width=canvas.clientWidth,height=canvas.clientHeight;if(!width||!height)return;
  const dpr=Math.min(devicePixelRatio||1,2);
  if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){
   canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  }
  let motion=false;
  if(!drag&&!reduce.matches){
   if(Math.max(Math.abs(toLon-lon),Math.abs(toLat-lat),Math.abs(zoomTarget-scale)*35)>.08){lon+=(toLon-lon)*.17;lat+=(toLat-lat)*.17;scale+=(zoomTarget-scale)*.17;motion=true;}
   else{lon=toLon;lat=toLat;scale=zoomTarget;}
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,width,height);
  const cx=width*.5,cy=height*.49,r=Math.min(width*.401,height*.434)*scale;
  radius=r;
  const cl=Math.cos(lon*rad),sl=Math.sin(lon*rad),cb=Math.cos(lat*rad),sb=Math.sin(lat*rad);
  function project(p){
   const m=p[0]*cl+p[1]*sl;
   return [cx+r*(-p[0]*sl+p[1]*cl),cy-r*(p[2]*cb-m*sb),m*cb+p[2]*sb];
  }
  const disk=ctx.createRadialGradient(cx-r*.29,cy-r*.35,r*.02,cx,cy,r);
  disk.addColorStop(0,'#173645');disk.addColorStop(.65,'#102736');disk.addColorStop(1,'#07131f');
  ctx.save();ctx.shadowBlur=25;ctx.shadowColor='#65b3d340';
  ctx.beginPath();ctx.arc(cx,cy,r,0,PI2);ctx.fillStyle=disk;ctx.fill();ctx.restore();
  ctx.lineWidth=.65;ctx.strokeStyle='rgba(116,197,213,.28)';
  for(const line of rings){
   ctx.beginPath();let pen=false;
   for(const p of line){const [x,y,z]=project(p);if(z<0){pen=false;continue;}if(pen)ctx.lineTo(x,y);else ctx.moveTo(x,y);pen=true;}
   ctx.stroke();
  }
  const color=['rgba(109,188,207,.29)','rgba(121,207,220,.50)','rgba(151,222,221,.73)'], buckets=[[],[],[]];
  for(const p of dots){
   const [x,y,z]=project(p);if(z<=0||x<0||x>width||y<0||y>height)continue;
   const bin=z<.28?0:z<.66?1:2;
   buckets[bin].push(x,y);
  }
  const dotSize=clamp(Math.min(width,height)*.0036*scale,1,3);
  buckets.forEach((bucket,i)=>{ctx.fillStyle=color[i];ctx.beginPath();const s=dotSize*(.59+.2*i);for(let j=0;j<bucket.length;j+=2)ctx.rect(bucket[j],bucket[j+1],s,s);ctx.fill();});
  ctx.beginPath();ctx.arc(cx,cy,r,0,PI2);ctx.strokeStyle='#75b9d295';ctx.lineWidth=1.2;ctx.stroke();
  visible=all.map(p=>({p,xyz:project(p.vec)})).filter(({xyz:[x,y,z]})=>z>.028&&x>-12&&x<width+12&&y>-12&&y<height+12);
  visible.sort((a,b)=>Number(a.p.id===active)-Number(b.p.id===active));
  for(const {p,xyz:[x,y]} of visible){
   const chosen=p.id===active, paint=p.custom?'#dec084':chosen?'#ffde9e':'#a4ecdc',pr=chosen?5.7:3.7;
   if(chosen){
    ctx.strokeStyle='#ffde9e70';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,12,0,PI2);ctx.stroke();
   }
   ctx.save();ctx.shadowBlur=chosen?15:8;ctx.shadowColor=paint;
   ctx.beginPath();ctx.arc(x,y,pr,0,PI2);ctx.strokeStyle=paint;ctx.lineWidth=1.4;
   if(p.approx)ctx.stroke();else{ctx.fillStyle=paint;ctx.fill();}
   ctx.restore();
  }
  const selected=visible.find(e=>e.p.id===active);
  if(selected){
   const [x,y]=selected.xyz,name=selected.p[language];
   ctx.font='600 12px system-ui,sans-serif';
   const w=Math.min(ctx.measureText(name).width+18,width-18),left=clamp(x+13,8,width-w-8),top=clamp(y-30,8,height-31);
   ctx.fillStyle='#0b1824';ctx.strokeStyle='#d4be8b90';ctx.fillRect(left,top,w,24);ctx.strokeRect(left,top,w,24);
   ctx.fillStyle='#f8e2b9';ctx.fillText(name,left+9,top+16,w-18);
  }
  canvas.dataset.orientation=lon.toFixed(1)+','+lat.toFixed(1);
  canvas.dataset.zoom=scale.toFixed(2);
  if(motion)invalidate();
 }
 function relative(e){const box=canvas.getBoundingClientRect();return [e.clientX-box.left,e.clientY-box.top];}
 function hit(x,y){
  let id=null,best=13;
  for(const {p,xyz:[a,b]} of visible){const d=Math.hypot(x-a,y-b);if(d<best){best=d;id=p.id;}}
  return id;
 }
 canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0||drag)return;
  const [x,y]=relative(e);drag={id:e.pointerId,x,y,lon,lat,moved:false};canvas.setPointerCapture(e.pointerId);
 });
 canvas.addEventListener('pointermove',e=>{
  const [x,y]=relative(e);
  if(!drag){canvas.style.cursor=hit(x,y)?'pointer':'grab';return;}
  if(e.pointerId!==drag.id)return;
  const dx=x-drag.x,dy=y-drag.y;
  if(Math.hypot(dx,dy)>4)drag.moved=true;
  if(!drag.moved)return;
  canvas.style.cursor='grabbing';
  const factor=64/Math.max(110,radius);
  toLon=lon=wrap(drag.lon-dx*factor);toLat=lat=clamp(drag.lat+dy*factor,-82,82);
  invalidate();
 });
 for(const evt of ['pointerup','pointercancel'])canvas.addEventListener(evt,e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const moved=drag.moved;drag=null;canvas.style.cursor='grab';
  if(evt==='pointerup'&&!moved){const p=hit(...relative(e));if(p)onSelect(p);}
 });
 canvas.addEventListener('keydown',e=>{
  const dirs={ArrowLeft:[-14,0],ArrowRight:[14,0],ArrowUp:[0,10],ArrowDown:[0,-10]};
  if(dirs[e.key]){e.preventDefault();const [dx,dy]=dirs[e.key];aim(toLon+dx,toLat+dy);}
  else if(['+','=','-'].includes(e.key)){e.preventDefault();zoom(e.key==='-'?1/1.24:1.24);}
 });
 new ResizeObserver(invalidate).observe(canvas);
 return {invalidate,zoom,reset:()=>aim(5,24,1),
 focus:p=>aim(p.lon,p.lat,Math.max(zoomTarget,1.32)),
 select:id=>{active=id;invalidate();},
 set:(items,lang)=>{all=items.map(p=>({...p,vec:coords(p.lon,p.lat)}));language=lang;invalidate();}
 };
};
