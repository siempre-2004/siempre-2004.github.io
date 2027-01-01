// Orthographic mesh renderer. Draw back to front so a fold can hide its far side.
(() => {
  'use strict';
  const M=typeof module!=='undefined'&&module.exports?require('./surface.js'):window.CurveSurface;
  const {sin,cos,hypot,abs,min,max}=Math;
  const clamp=(n,lo=0,hi=1)=>max(lo,min(hi,n));
  // A small cover may sample every second vertex of the solved 17 × 17 grid.
  const thumbnail=[];
  for(let r=0;r<16;r+=2)for(let c=0;c<16;c+=2){
    const i=r*17+c;
    thumbnail.push([i,i+2,i+34],[i+2,i+36,i+34]);
  }
  function project(pose,edit,w,h){
    const {yaw,pitch}=pose,a=cos(yaw),b=sin(yaw),c=cos(pitch),s=sin(pitch);
    function rotate([x,y,z]){
      const along=b*x+a*y;
      return [a*x-b*y,-along*s-z*c,along*c-z*s];
    }
    const raw=edit.vertices.map(rotate);
    const x=raw.map(p=>p[0]),y=raw.map(p=>p[1]);
    const vmin=min(-.85,...y),vmax=max(.85,...y);
    const scale=min(.86*w/max(2.42,max(...x)-min(...x)),.82*h/(vmax-vmin));
    const dx=w*.5,dy=h*.505-scale*(vmax+vmin)/2;
    const screen=([x,y,d])=>[dx+scale*x,dy+scale*y,d];
    return {points:raw.map(screen),scale,loc:p=>screen(rotate(p)),vertical:scale*c};
  }
  function line(ctx,pts,stroke,width=1,close=false){
    ctx.beginPath();for(const p of pts)ctx.lineTo(p[0],p[1]);
    if(close)ctx.closePath();
    ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();
  }
  function spot(ctx,[x,y],r,ink){
    ctx.fillStyle=ink;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  }
  const shade=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*clamp(t));
  const color=p=>'rgb('+p.map(x=>Math.round(clamp(x,0,255))).join(',')+')';
  function tint([i,j,k],vertices,pose,strain,heat) {
    const [x,y,z]=vertices[i],[X,Y,Z]=vertices[j],[u,v,w]=vertices[k];
    const nx=(Y-y)*(w-z)-(Z-z)*(v-y),ny=(Z-z)*(u-x)-(X-x)*(w-z),nz=(X-x)*(v-y)-(Y-y)*(u-x);
    const inv=1/hypot(nx,ny,nz),a=cos(pose.yaw),b=sin(pose.yaw);
    const r=(nx*a-ny*b)*inv,f=(nx*b+ny*a)*inv,h=nz*inv;
    const incidence=clamp(-f*cos(pose.pitch)+h*sin(pose.pitch));
    // Broad skylight, cool strip reflection and warm grazing light.
    const diffuse=clamp(.65*h+.56*f-.55*r);
    const lobe=clamp(.97*h-.18*r-.13*f)**48;
    const rim=(1-incidence)**3;
    const strip=Math.exp(-((f+.42*r-.13)**2)*132);
    const d=(strain[i]+strain[j]+strain[k])/3;
    let base=heat?shade([53,74,78],d>=0?[255,139,56]:[55,151,255],abs(d)/.5)
      :shade([10,37,42],[99,183,148],diffuse*.87+.065*sin(3*x+2*y));
    if(!heat){
      base=shade(base,[13,64,69],clamp(.47-f-.55*r)*.75);
      base=shade(base,[208,249,204],max(.87*strip,.6*lobe));
      base=shade(base,[250,182,98],clamp(-r*.6+1.18*f-.24+rim)*.95);
    }
    return color(shade(base,[221,255,225],rim*.3));
  }
  function draw(ctx,w,h,edit,pose){
    const {points,scale,loc,vertical}=project(pose,edit,w,h);
    const size=clamp(w/750,.68,1.4);
    ctx.save();ctx.clearRect(0,0,w,h);
    ctx.lineJoin='round';ctx.lineCap='round';
    const aura=ctx.createRadialGradient(w/2,h*.45,0,w/2,h*.45,w*.66);
    aura.addColorStop(0,'#1b3934');aura.addColorStop(.72,'#0e201f');aura.addColorStop(1,'#0c191a');
    if(!pose.cutout){ctx.fillStyle=aura;ctx.fillRect(0,0,w,h)}
    for(let n=-6;n<=6;n++){
      for(const flip of [true,false]){
        const end=l=>loc(flip?[n/4,l,-.42]:[l,n/4,-.42]);
        if(!pose.cutout)line(ctx,[end(-1.5),end(1.5)],n===0?'#99ccb732':'#add9b712',size*.84);
      }
    }
    const shadow=ctx.createRadialGradient(w/2,h*.67,h*.09,w/2,h*.67,w*.39);
    shadow.addColorStop(0,pose.cutout?'#06131455':'#061314ba');shadow.addColorStop(1,'#0a161700');
    ctx.fillStyle=shadow;ctx.fillRect(0,0,w,h);
    const depth=face=>points[face[0]][2]+points[face[1]][2]+points[face[2]][2];
    const stride=pose.thumbnail?2:1;
    const tris=(pose.thumbnail?thumbnail:M.faces).slice().sort((a,b)=>depth(b)-depth(a));
    const guide=edit.row*17;
    const hero=pose.cutout && ctx.canvas?.id==="cg-hero-canvas";
    const wire=pose.wire!==false;
    for(const face of tris){
      const pts=face.map(i=>points[i]);
      if(hero){
        const u=face.reduce((sum,i)=>sum+i%17,0)/24-1;
        const v=face.reduce((sum,i)=>sum+Math.floor(i/17),0)/24-1;
        const edge=clamp((1-hypot(u,v))/.62);
        ctx.globalAlpha=edge*edge*(3-2*edge);
      }
      const fill=tint(face,edit.vertices,pose,edit.dz,pose.heat);
      line(ctx,pts,fill,1.1,true);ctx.fillStyle=fill;ctx.fill();
      if(wire){
        line(ctx,pts,'#0423275c',size*.76,true);
        const [p,q,r]=pts;
        line(ctx,face[1]-face[0]===stride?[q,p,r]:[p,q,r],'#d2fff45a',size*.95);
      }
      if(!hero&&face[0]>=guide&&face[0]<guide+16&&face[1]-face[0]===stride)
        line(ctx,pts.slice(0,2),'#f6dcc0',size*2);
    }
    if(hero)ctx.globalAlpha=1;
    // Fade the hero as one surface so shared triangle edges stay even.
    if(pose.cutout){
      ctx.save();
      ctx.globalCompositeOperation='destination-in';
      ctx.fillStyle=hero?'rgba(0,0,0,.39)':'rgba(0,0,0,.72)';
      ctx.fillRect(0,0,w,h);
      ctx.restore();
    }
    if(hero){
      const t=performance.now()*.00048;
      const bloom=([x,y],radius,rgba)=>{
        const g=ctx.createRadialGradient(x,y,0,x,y,radius);
        g.addColorStop(0,rgba);g.addColorStop(1,'rgba(106,210,193,0)');
        ctx.fillStyle=g;ctx.fillRect(x-radius,y-radius,2*radius,2*radius);
      };
      ctx.save();
      ctx.globalCompositeOperation='lighter';
      for(let j=3;j<15;j+=2){
        const row=points.slice(j*17,j*17+17);
        const peak=8+4*sin(t+j*.32);
        const k=Math.floor(peak),f=peak-k;
        bloom(row[k].map((x,i)=>x*(1-f)+row[k+1][i]*f),h*.22,'rgba(96,198,177,.075)');
      }
      bloom(points[guide+8],h*.27,'rgba(236,166,89,.085)');
      ctx.restore();
    }else for(const i of M.perimeter)if(i%2===0)spot(ctx,points[i],1.65*size,edit.pinned?'#f3c088':'#e8ffe29c');
    const trace=points.slice(guide,guide+17);
    const handles=edit.target.map((val,i)=>{
      const [x,y,z]=M.grid[guide+i];return loc([x,y,z+val]);
    });
    if(hero){
      const phase=performance.now()*.00055;
      const light=document.documentElement.dataset.theme==='light';
      const jade=light?'26,104,99':'141,227,209',gold=light?'157,89,26':'255,198,118';
      ctx.save();
      // Sweep smooth contours through the deformed surface in world space.
      for(let j=-12;j<=12;j++){
        const v=j/12,ring=[];
        for(let i=0;i<=64;i++){
          const u=i/64, x=u*2-1, y=v*.83;
          const row=8+8*y, a=Math.floor(row), b=Math.min(15,Math.floor(u*16));
          const sample=r=>{
            const at=k=>edit.dz[r*17+max(0,min(16,b+k))];
            const p=at(-1),q=at(0),s=at(1),t=at(2),f=u*16-b;
            return q+.5*f*(s-p+f*(2*p-5*q+4*s-t+f*(3*(q-s)+t-p)));
          };
          const z=sample(a)*(1-row+a)+sample(a+1)*(row-a);
          ring.push(loc([x,y,z+.08*sin(Math.PI*x)*cos(Math.PI*y)+v*(.22*sin(x*3.8+phase+v)-.13)]));
        }
        const ink=abs(j)<4?gold:jade;
        const g=ctx.createLinearGradient(...ring[0].slice(0,2),...ring[64].slice(0,2));
        const alpha=j===0 ? .96:(.48-.28*abs(v))*(1-v*v);
        for(const [p,k] of [[0,0],[.18,.65],[.5,1],[.82,.72],[1,0]])
          g.addColorStop(p,'rgba('+ink+','+alpha*k+')');
        if(j===0){ctx.shadowColor='#ffc77b';ctx.shadowBlur=10*size}
        line(ctx,ring,g,size*(j===0?2.2:1.05));
        ctx.shadowBlur=0;
        if(j%3===0){
          const f=32+25*sin(phase+j*.71),n=Math.floor(f);
          const pt=ring[n].map((x,i)=>x+(ring[n+1][i]-x)*(f-n));
          spot(ctx,pt,size*(j===0?3:1.7),'rgba('+ink+',.9)');
        }
      }
      ctx.restore();ctx.restore();
      return {points,scale,vertical,loc,handles};
    }
    ctx.save();ctx.setLineDash([3,5]);
    line(ctx,handles,'#fbedd5',1.45*size);ctx.restore();
    line(ctx,trace,'#652e18',4.1*size);
    line(ctx,trace,'#ffb25d',2.45*size);
    for(let i=0;i<17;i++){
      const p=handles[i],hot=i===pose.hot;
      const r=size*(hot?8:i===8?6:i%4===0?4.7:2);

      if(i%4===0||hot){spot(ctx,p,r+1.6*size,'#4e331f');spot(ctx,p,r,'#ffae5d');}
      spot(ctx,p,r*.57,'#fff6d8');
    }
    ctx.restore();return {points,scale,vertical,loc,handles};
  }
  const api={draw,project,tint};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else window.SurfaceView=api;
})();
