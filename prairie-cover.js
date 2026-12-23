'use strict';
// Art from siempre-2004/EcoSystem_VisualStudio, playground/data.
// This short illustration uses the project's behaviour colours, without its debug UI.
window.createMeadow = (grid, reduced) => {
  let canvas, ctx, paint, visible=false, frame=0, last=0, time=0;
  const observer='IntersectionObserver' in window ? new IntersectionObserver(entries=>{
    for(const e of entries) if(e.target===canvas) visible=e.isIntersecting;
    sync();
  }) : null;
  function tick(now){
    if(!last)last=now;
    if(now-last>=40){
      time+=Math.min(now-last,100)/1000;
      last=now;
      paint(time);
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    last=0;
    if(!canvas||!paint||!visible||document.hidden)return;
    paint(time);
    if(!reduced.matches&&!grid.classList.contains('motion-paused'))frame=requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener?.('change',sync);
  window.addEventListener('portfolio-motion',sync);
  function load(name){
    return new Promise((resolve,reject)=>{
      const img=new Image();
      img.onload=()=>resolve(img);
      img.onerror=reject;
      img.src='./assets/prairie/'+name+'.png';
    });
  }
  let loading;
  function attach(target){
    observer?.disconnect();
    canvas=target;
    visible=!!target&&!observer;
    if(target){
      ctx=canvas.getContext('2d');
      ctx.imageSmoothingEnabled=false;
      observer?.observe(canvas);
      loading ??= Promise.all(['tiles','wolf','herder'].map(load))
        .then(images=>{paint=scene(...images);sync();})
        .catch(()=>{loading=null;}); // The original gameplay still remains as a fallback.
    }
    sync();
  }
  function scene(tiles,wolf,herder){
    const {round,sin,cos}=Math;
    let seed=317;
    const random=()=>((seed=seed*16807%2147483647)/2147483647);
    function surface(w,h){
      const c=document.createElement('canvas');
      c.width=w;c.height=h;
      return c.getContext('2d');
    }
    // Stamp the grass once, then vary light in little banks across the field.
    const field=surface(416,234), ripples=[], blades=[];
    for(let y=0;y<234;y+=16)for(let x=0;x<416;x+=16)
      field.drawImage(tiles,0,0,16,16,x,y,16,16);
    const inlet=[112,96,80,48,48,16,0];
    const water=y=>inlet[Math.floor(y/16)]||0;
    for(let y=0;y<234;y+=4)for(let x=0;x<416;x+=4){
      const shade=sin(x/35+y/28)+cos(y/17-x/56)*.68+cos(x/12+y/10)*.19+random()*.26;
      field.fillStyle='rgba(16,58,41,'+(.27+.1*shade)+')';
      field.fillRect(x,y,4,4);
      if(x<water(y)){
        const edge=x>=water(y)-4||x>=water(y+4);
        field.fillStyle=edge?'#a5c999':x>=water(y)-8||x>=water(y+8)?'#75b5a7':'#548f99';
        field.fillRect(x,y,4,4);
        if(random()<.046)ripples.push([x,y,random()*6]);
      }else if(random()<.15){
        field.fillStyle=shade<0?'#d7ec804d':'#2445254f';
        field.fillRect(x,y,2,1);
      }
    }
    for(let i=0;i<80;i++){
      const cx=random()*430-7,cy=random()*250-8;
      for(let j=0;j<5;j++){
        const x=round(cx+random()*48-24),y=round(cy+random()*26-13);
        if(x<water(y+13)-2)continue;
        const stage=1+Math.floor(random()*6);
        field.globalAlpha=.46+random()*.46;
        field.drawImage(tiles,16*stage,0,16,16,x,y,16,16);
        if(stage>=5&&random()<.4)blades.push([x,y,stage]);
      }
    }
    field.globalAlpha=1;
    // Cache two wool frames for each state, keeping the outlines and shadows.
    function tint(img,x,y,r,g,b){
      const s=surface(50,30);
      s.drawImage(img,x,y,50,30,0,0,50,30);
      const pixels=s.getImageData(0,0,50,30),d=pixels.data;
      for(let i=0;i<d.length;i+=4){d[i]*=r;d[i+1]*=g;d[i+2]*=b;}
      s.putImageData(pixels,0,0);
      return s.canvas;
    }
    const wool=(...rgb)=>[0,50].map(x=>tint(tiles,x,60,...rgb));
    const eating=wool(.37,.75,1.12),escape=wool(1.06,.38,.29),search=wool(.62,1,.49);
    const idle=wool(1.1,1.12,1),hunter=tint(wolf,0,0,1.25,.55,.37);
    function actor(img,x,y,mirror,lift=0,width=16){
      ctx.save();
      ctx.translate(round(x),round(y));
      ctx.fillStyle='#1f341e4d';
      ctx.fillRect(-width,-2,width*2,4);
      ctx.fillRect(2-width,-3,width*2-4,6);
      if(mirror)ctx.scale(-1,1);
      ctx.drawImage(img,-25,-27-round(lift));
      ctx.restore();
    }
    return t=>{
      ctx.drawImage(field.canvas,0,0);
      ctx.fillStyle='#cff9d788';
      for(const [x,y,a] of ripples)ctx.fillRect(x+round(2*sin(t+a)),y,round(3+3*cos(t*2+a)),1);
      for(const [x,y,k] of blades)ctx.drawImage(tiles,k*16,0,16,16,x+round(sin(t*2+x*.04)),y,16,16);
      const step=Math.floor(t*7)%2;
      actor(eating[+(sin(t*2)>.22)],128,58,false);
      actor(idle[step],258+21*sin(t*.56),45+6*sin(t*1.12),cos(t*.56)>0,step);
      actor(herder,333+6*sin(t*.7),87+2*cos(t*1.4),false,0,6);
      const grazing=cos(t*.63)<-.86;
      actor((grazing?eating:search)[step],77+22*cos(t*.63),194+4*sin(t*1.26),!grazing&&sin(t*.63)<0,grazing?0:step);
      actor(idle[+(cos(t*2)>.24)],221,209,true);
      // Stagger the turnarounds so the wolf follows the same bend a beat later.
      const phase=(t+2.25)%12/6;
      const right=phase<1, u=phase%1;
      const path=x=>134+19*sin(x/68+.45);
      const sx=right?-61+610*u:477-610*u;
      const wx=right?sx-74:sx+74;
      actor(escape[step],sx,path(sx),right,4*Math.abs(sin(t*10)));
      actor(hunter,wx,path(wx),!right,3*Math.abs(sin(t*8)));
    };
  }
  return {attach};
};
