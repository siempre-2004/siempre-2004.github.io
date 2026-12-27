(() => {
  'use strict';
  const atlas = new Image();
  atlas.src = '../assets/skytiles/tilesheet.png';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let cleanup = () => {};
  const number = n => n.toLocaleString('en-US');
  const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
  const colors = ['#926448','#a67b51','#7a544a','#6d4b42','#98714e','#605350'];
  function tile(ctx,id,x,y,s) {
    id = ((id%132)+132)%132;
    ctx.fillStyle = colors[(id*7)%colors.length]; ctx.fillRect(x,y,s,s);
    if(atlas.complete&&atlas.naturalWidth) ctx.drawImage(atlas,id%12*16,Math.floor(id/12)*16,16,16,x,y,s,s);
  }
  function setupCanvas(canvas,w,h) {
    const scale=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    const ctx=canvas.getContext('2d',{alpha:true});ctx.setTransform(scale,0,0,scale,0,0);
    ctx.imageSmoothingEnabled=false;
    return ctx;
  }
  function idAt(x,y,seed) {
    const p=Math.imul(x+17231,73856093)^Math.imul(y+5137,19349663)^Math.imul(seed+1,83492791);
    return (p>>>0)%132;
  }
  window.addEventListener('portfolio-language',({detail:{lang}})=>{
    cleanup();
    const t=(zh,en)=>lang==='zh'?zh:en;
    const listeners=[], observers=[];
    function listen(el,event,fn,opts){el.addEventListener(event,fn,opts);listeners.push(()=>el.removeEventListener(event,fn,opts));}
    function visible(el,callback){
      if(!('IntersectionObserver' in window)){callback(true);return;}
      const ob=new IntersectionObserver(entries=>callback(entries[0].isIntersecting),{threshold:.04});
      ob.observe(el);observers.push(ob);
    }
    const top=document.querySelector('.case-top');
    if(!top)return;
    top.querySelector('h1').textContent='SkyTiles';
    top.querySelector('.case-summary').textContent=t('一扇视窗，三个尺度。为什么地图再大，也不必把所有瓦片画到屏幕上？','One viewport, three scales. Why draw every tile when only a fraction can reach the screen?');
    const lab=document.createElement('section');lab.className='sky-lab';lab.id='tile-lab';
    lab.innerHTML=`<div class="sky-lab-top"><strong>SKYTILES / ${t('实时像素地图','LIVE PIXEL WORLD')}</strong><span>${t('原素材 · 网页交互复现','Original sprites · Web reconstruction')}</span></div>
      <div class="sky-stage"><canvas tabindex="0" aria-label="${t('互动相机范围，点击定位或使用方向键移动','Interactive camera bounds, tap or use arrow keys to move')}"></canvas></div>
      <div class="sky-lab-footer"><div class="sky-commands" role="group" aria-label="${t('地图与相机控制','Map and camera controls')}">
      <button data-size="32" aria-pressed="true">32 × 32</button><button data-size="128" aria-pressed="false">128 × 128</button><button data-size="1024" aria-pressed="false">1024 × 1024</button>
      <span class="sky-spacer"></span><button data-act="cull" aria-pressed="false">F · ${t('剔除','Cull')}</button><button data-act="lock" aria-pressed="false">C · ${t('锁定','Lock')}</button><button data-act="shuffle">${t('重排地图','Reshuffle')}</button><button data-act="play" aria-pressed="true">${t('暂停动画','Pause')}</button></div>
      <div class="sky-readings"><div class="sky-stat"><small>${t('全图瓦片总数','WORLD TILES')}</small><output data-num="world">1,024</output></div><div class="sky-stat"><small>${t('视窗相交格数','VISIBLE TILES')}</small><output data-num="visible">126</output></div><div class="sky-stat"><small>${t('范围筛除比例','OUTSIDE VIEW')}</small><output data-num="outside">87.7%</output></div></div>
      <div class="sky-drag-note"><kbd>← ↑ ↓ →</kbd><p class="sky-lab-note">${t('点击地图或聚焦后用方向键移动视窗。数值来自当前示意的几何计算，不是 C++ 实测帧率或 draw call。','Tap the map or focus and use arrow keys. Counts describe this geometric illustration, not C++ benchmarks or draw calls.')}</p></div>
      <a class="text-link" style="font-size:.85rem;justify-self:start" href="https://github.com/siempre-2004/SkyTiles_VisualStudio#a-slower-camera" target="_blank" rel="noopener noreferrer">${t('在 C++ 里调慢相机','Slow the camera down in C++')} ↗</a></div>`;
    top.append(lab);
    const canvas=lab.querySelector('canvas'),W=960,H=515,ctx=setupCanvas(canvas,W,H),T=24,cols=36,rows=18;
    let mapSize=32,culling=false,locked=false,seed=0,run=!reduced.matches,seen=false,raf=0,last=0,phase=0,focusX=16,focusY=16,offsetX=0,offsetY=0,oldFocus=null;
    const cameraW=14,cameraH=9;
    const outputs=Object.fromEntries([...lab.querySelectorAll('[data-num]')].map(n=>[n.dataset.num,n]));
    const button=a=>lab.querySelector('[data-act="'+a+'"]');
    function geometry(){
      const nCols=Math.min(cols,mapSize),nRows=Math.min(rows,mapSize);
      const ox=clamp(Math.floor(mapSize/2-nCols/2),0,mapSize-nCols),oy=clamp(Math.floor(mapSize/2-nRows/2),0,mapSize-nRows);
      const sx=(W-nCols*T)/2,sy=(H-nRows*T)/2+7;
      return {nCols,nRows,ox,oy,sx,sy};
    }
    function draw(){
      const {nCols,nRows,ox,oy,sx,sy}=geometry();
      const left=clamp(focusX-cameraW/2,ox,ox+nCols-cameraW),up=clamp(focusY-cameraH/2,oy,oy+nRows-cameraH);
      const right=left+cameraW,bottom=up+cameraH,lx=sx+(left-ox)*T,ly=sy+(up-oy)*T;
      ctx.clearRect(0,0,W,H);
      ctx.fillStyle='#251f1f55';ctx.fillRect(sx-6,sy-6,nCols*T+12,nRows*T+12);
      // Render the visible local study. Outside cells are a diagram, never millions of DOM nodes.
      for(let y=oy;y<oy+nRows;y++)for(let x=ox;x<ox+nCols;x++){
        const hit=x<right&&x+1>left&&y<bottom&&y+1>up;
        if(culling&&!hit)continue;
        ctx.globalAlpha=hit?1:.37;
        tile(ctx,idAt(x,y,seed),sx+(x-ox)*T,sy+(y-oy)*T,T);
      }
      ctx.globalAlpha=1;
      ctx.strokeStyle='#c4baa340';ctx.lineWidth=1;
      if(culling){for(let i=0;i<=nCols;i++){ctx.beginPath();ctx.moveTo(sx+i*T,sy);ctx.lineTo(sx+i*T,sy+nRows*T);ctx.stroke();}for(let i=0;i<=nRows;i++){ctx.beginPath();ctx.moveTo(sx,sy+i*T);ctx.lineTo(sx+nCols*T,sy+i*T);ctx.stroke();}}
      ctx.strokeStyle='#ffdf9c';ctx.lineWidth=2;ctx.strokeRect(lx,ly,cameraW*T,cameraH*T);
      const edge=26;ctx.lineWidth=4;ctx.beginPath();
      for(const [x,y,dx,dy] of [[lx,ly,1,1],[lx+cameraW*T,ly,-1,1],[lx,ly+cameraH*T,1,-1],[lx+cameraW*T,ly+cameraH*T,-1,-1]]){ctx.moveTo(x+dx*edge,y);ctx.lineTo(x,y);ctx.lineTo(x,y+dy*edge);}ctx.stroke();
      ctx.fillStyle='#17252b';ctx.fillRect(lx,ly-24,146,22);ctx.font='14px monospace';ctx.fillStyle='#ffe4ad';ctx.fillText(locked?'CAM / LOCK':'CAM / LIVE',lx+8,ly-8);
      ctx.strokeStyle='#ffe4ad';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(lx+cameraW*T/2-10,ly+cameraH*T/2);ctx.lineTo(lx+cameraW*T/2+10,ly+cameraH*T/2);ctx.moveTo(lx+cameraW*T/2,ly+cameraH*T/2-10);ctx.lineTo(lx+cameraW*T/2,ly+cameraH*T/2+10);ctx.stroke();
      // Full world minimap, including on the 1,024 x 1,024 map.
      const mx=W-107,my=8,ms=88,k=ms/mapSize;
      ctx.fillStyle='#17252be8';ctx.fillRect(mx-9,my-3,106,106);ctx.strokeStyle='#c7b898';ctx.lineWidth=1;ctx.strokeRect(mx,my,ms,ms);
      ctx.fillStyle='#bba07555';ctx.fillRect(mx+ox*k,my+oy*k,nCols*k,nRows*k);
      ctx.fillStyle='#ffe0a1';ctx.fillRect(mx+left*k,my+up*k,Math.max(1.5,cameraW*k),Math.max(1.5,cameraH*k));
      ctx.fillStyle='#ddd3bc';ctx.font='10px monospace';ctx.fillText('WORLD',mx,my+100);
      const n=(Math.ceil(right)-Math.floor(left))*(Math.ceil(bottom)-Math.floor(up));
      outputs.world.value=number(mapSize*mapSize);outputs.visible.value=number(n);outputs.outside.value=(100*(1-n/(mapSize*mapSize))).toFixed(mapSize>=1024?3:1)+'%';
    }
    function sync(){
      lab.querySelectorAll('[data-size]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.size===mapSize)));
      button('cull').setAttribute('aria-pressed',String(culling));button('lock').setAttribute('aria-pressed',String(locked));button('play').setAttribute('aria-pressed',String(run));button('play').textContent=run?t('暂停动画','Pause'):t('播放动画','Animate');draw();
    }
    function stop(){cancelAnimationFrame(raf);raf=0;}
    function frame(now){
      raf=0;if(!run||!seen||document.hidden||locked)return;
      if(now-last>=42){phase+=Math.min(0.09,(now-last)/1000)*.52;last=now;focusX=mapSize/2+Math.sin(phase)*7;focusY=mapSize/2+Math.cos(phase*.8)*3;draw();}
      raf=requestAnimationFrame(frame);
    }
    function start(){stop();if(run&&seen&&!document.hidden&&!locked){last=performance.now();raf=requestAnimationFrame(frame);}}
    function manual(){run=false;stop();sync();}
    function changeSize(v){mapSize=v;focusX=v/2;focusY=v/2;oldFocus=null;sync();}
    function lock(){if(!locked){oldFocus=[focusX,focusY];locked=true;focusX=mapSize/2;focusY=mapSize/2;}else{locked=false;if(oldFocus)[focusX,focusY]=oldFocus;}sync();start();}
    listen(lab,'click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.size){changeSize(+b.dataset.size);return;}switch(b.dataset.act){case 'cull':culling=!culling;break;case 'lock':lock();return;case 'shuffle':seed++;break;case 'play':run=!run;start();break;}sync();});
    function position(e){if(locked)return;const r=canvas.getBoundingClientRect(),g=geometry();focusX=g.ox+((e.clientX-r.left)*W/r.width-g.sx)/T;focusY=g.oy+((e.clientY-r.top)*H/r.height-g.sy)/T;focusX=clamp(focusX,g.ox+cameraW/2,g.ox+g.nCols-cameraW/2);focusY=clamp(focusY,g.oy+cameraH/2,g.oy+g.nRows-cameraH/2);manual();}
    listen(canvas,'pointerdown',e=>{position(e);if(e.pointerType==='mouse'){canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true});}});
    listen(canvas,'pointermove',e=>{if(e.pointerType==='mouse'&&canvas.hasPointerCapture(e.pointerId)&&e.buttons)position(e);});
    listen(canvas,'keydown',e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d||locked)return;e.preventDefault();const g=geometry();focusX=clamp(focusX+d[0],g.ox+cameraW/2,g.ox+g.nCols-cameraW/2);focusY=clamp(focusY+d[1],g.oy+cameraH/2,g.oy+g.nRows-cameraH/2);manual();});
    visible(lab,v=>{seen=v;start();});
    listen(document,'visibilitychange',start);
    listen(reduced,'change',()=>{if(reduced.matches){run=false;stop();sync();}});
    sync();

    // Three comic frames: data, atlas lookup, and actual 2D coordinates.
    const pipeline=document.querySelector('#pipeline');
    pipeline.querySelector('.case-lead').textContent=t('地图不是一张大图片，而是数字组成的网格。JSON 提供贴图、瓦片尺寸与地图尺寸；C++ 根据编号寻找对应的像素瓦片，再按行列构建地图。','A map is a grid of numbers, not one giant image. JSON describes the texture, tile size and dimensions; C++ looks up tile IDs and places them by row and column.');
    const comic=document.createElement('div');comic.className='sky-comic';
    comic.innerHTML=`<article class="sky-panel"><div class="sky-comic-kicker">FRAME 01 / DATA</div><h3>${t('我是谁？','Who am I?')}</h3><div class="sky-panel-visual"><pre>{
 "tileset": "tilesheet.png",
 "tileSize": 16,
 "mapSize": {"width":4,"height":3},
 "layers": [{"data": [
   4, 5, 6, 7,
   84, <span class="sky-hi">97</span>, 9, 82,
   12, 13, 14, 15
 ]}]
}</pre></div><p class="sky-speech"><i class="sky-character" aria-hidden="true"></i>${t('“我在 JSON 里只是一个编号：97。”','“In JSON, I’m just a number: 97.”')}</p></article>
    <article class="sky-panel"><div class="sky-comic-kicker">FRAME 02 / ATLAS</div><h3>${t('找到我的像素','Find my pixels')}</h3><div class="sky-panel-visual"><canvas data-comic="atlas" aria-label="${t('瓦片图集中的第97号瓦片','Tile 97 highlighted in the sprite atlas')}"></canvas></div><p class="sky-speech"><i class="sky-character" aria-hidden="true"></i>${t('“一行 12 格！97 ÷ 12，定位到第 8 行、第 1 列。”','“12 tiles per row. ID 97 points to row 8, column 1.”')}</p></article>
    <article class="sky-panel"><div class="sky-comic-kicker">FRAME 03 / MAP</div><h3>${t('去世界里的位置','Take my place')}</h3><div class="sky-panel-visual"><canvas data-comic="map" aria-label="${t('数据变为 4 × 3 像素地图','Data becomes a 4 by 3 pixel map')}"></canvas></div><p class="sky-speech"><i class="sky-character" aria-hidden="true"></i>${t('“我是 data[5]，地图坐标 (1,1)，像素位置 (16,16)！”','“I’m data[5]: grid (1,1), pixel (16,16)!”')}</p></article>`;
    pipeline.append(comic);
    const comicButtons=document.createElement('div');comicButtons.className='sky-step-control';comicButtons.innerHTML=`<button data-step="0" aria-pressed="true">JSON</button><button data-step="1" aria-pressed="false">Atlas</button><button data-step="2" aria-pressed="false">Map</button><span data-comic-text></span><button data-next>${t('下一格 ↗','Next frame ↗')}</button>`;pipeline.append(comicButtons);
    const example=document.createElement('p');example.className='sky-explainer';example.textContent=t('这里使用 4×3 的缩小教学地图和从 0 开始的图集编号，演示数据如何变成像素；原项目 JSON 示例采用 tileSize 16、mapSize 128×128，并包含 tileset 路径与 layers.data。','This 4×3 educational sample uses zero-based atlas IDs to illustrate the data-to-pixel process. The original JSON example uses tileSize 16 and mapSize 128×128, with a tileset path and layers.data.');pipeline.append(example);
    const ac=comic.querySelector('[data-comic="atlas"]'),mc=comic.querySelector('[data-comic="map"]');
    const aCtx=setupCanvas(ac,192,176),mCtx=setupCanvas(mc,192,144);
    const ids=[4,5,6,7,84,97,9,82,12,13,14,15];
    let step=0,comicTimer=0,comicSeen=false,comicManual=false;
    function comicDraw(){
      aCtx.clearRect(0,0,192,176);aCtx.fillStyle='#746352';aCtx.fillRect(0,0,192,176);
      if(atlas.complete&&atlas.naturalWidth)aCtx.drawImage(atlas,0,0,192,176);
      aCtx.strokeStyle='#ffffbd';aCtx.lineWidth=2;aCtx.strokeRect(16,128,16,16);
      mCtx.clearRect(0,0,192,144);
      ids.forEach((id,i)=>{mCtx.globalAlpha=step===2?1:.55;tile(mCtx,id,(i%4)*48,Math.floor(i/4)*48,48);});mCtx.globalAlpha=1;mCtx.strokeStyle='#ffe1a4';mCtx.lineWidth=3;mCtx.strokeRect(48,48,48,48);
    }
    function comicSync(){
      comic.querySelectorAll('.sky-panel').forEach((p,i)=>p.classList.toggle('active',i===step));
      comicButtons.querySelectorAll('[data-step]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.step===step)));
      comicButtons.querySelector('[data-comic-text]').textContent=[t('读取地图数据','Read tile IDs'),t('编号 → 源矩形','ID → source rectangle'),t('行列 → 世界坐标','Grid → world position')][step];comicDraw();
    }
    function comicLoop(){clearInterval(comicTimer);if(comicSeen&&!comicManual&&!reduced.matches&&!document.hidden)comicTimer=setInterval(()=>{step=(step+1)%3;comicSync();},2900);}
    listen(comicButtons,'click',e=>{const b=e.target.closest('button');if(!b)return;comicManual=true;step=b.hasAttribute('data-next')?(step+1)%3:+b.dataset.step;comicLoop();comicSync();});
    visible(comic,v=>{comicSeen=v;comicLoop();});listen(document,'visibilitychange',comicLoop);listen(reduced,'change',comicLoop);comicSync();

    // A transparent drawing illustrates the 3D frustum by its top-view cross-section.
    const camera=document.querySelector('#camera');
    camera.querySelector('.case-lead').textContent=t('2D 相机的可见区域是矩形，SkyTiles 先筛查附近地图区块，再判断瓦片矩形是否与相机范围相交。3D 相机使用视锥，思想类似：先排除画面之外的对象，再决定哪些需要提交绘制。','A 2D camera has rectangular bounds. SkyTiles selects nearby chunks, then tests tile rectangles for intersection. A perspective 3D camera uses a frustum: the same principle extends to objects outside the view volume.');
    const fr=document.createElement('section');fr.className='sky-frustum';
    fr.innerHTML=`<h3>Frustum culling · ${t('相机看向哪里？','Where does the camera look?')}</h3><p class="sky-explainer">${t('移动角度或改变视场角。金色是被保留的对象中心，灰蓝色是视锥截面之外的对象中心。启用剔除后，外部对象消失。','Change camera direction or field of view. Gold marks centers inside the frustum cross-section; slate marks centers outside. Toggle culling to hide outside objects.')}</p>
      <div class="sky-frustum-visual"><div class="sky-frustum-stage"><canvas aria-label="${t('透明背景的视锥截面实时示意','Live transparent cross-section of a viewing frustum')}"></canvas></div><div class="sky-frustum-controls">
      <label>${t('相机角度','Camera angle')} <output data-ang>0°</output><input data-angle type="range" min="-40" max="40" value="0" step="1"></label>
      <label>${t('水平视场角','Horizontal FOV')} <output data-deg>58°</output><input data-fov type="range" min="25" max="90" value="58" step="1"></label>
      <button data-fc aria-pressed="false">${t('启用剔除','Enable culling')}</button><output data-count>—</output></div></div>
      <p class="sky-frustum-caption">${t('上方为三维视锥的俯视截面教学图。完整三维视锥由近、远、左、右、上、下六个平面限定；真正的物体剔除通常还需利用包围盒或包围球进行相交测试。此处仅比较对象中心，不声称是原项目 OpenGL 源码。','This is a top-view teaching diagram of the 3D viewing frustum. A full 3D frustum has six planes (near, far, left, right, top, bottom); real object culling typically also tests bounding boxes or spheres. This diagram classifies centers only; it is not the original OpenGL implementation.')}</p>`;
    camera.append(fr);
    const fc=fr.querySelector('canvas'),fW=600,fH=360,fctx=setupCanvas(fc,fW,fH);
    let angle=0,fov=58,fcull=false,fSeen=false,fRaf=0,fLast=0,fTime=0;
    const dots=Array.from({length:28},(_,i)=>({x:128+(i*71%420),y:24+(i*53%312),r:8+(i%3)*2}));
    function fDraw(){
      fctx.clearRect(0,0,fW,fH);
      fctx.lineWidth=1;fctx.strokeStyle='#a4ae9a36';
      for(let x=24;x<fW;x+=30){fctx.beginPath();fctx.moveTo(x,0);fctx.lineTo(x,fH);fctx.stroke();}
      for(let y=4;y<fH;y+=30){fctx.beginPath();fctx.moveTo(0,y);fctx.lineTo(fW,y);fctx.stroke();}
      const cx=72,cy=fH/2,r=angle*Math.PI/180,spread=Math.tan(fov*Math.PI/360),near=34,far=300;
      const project=(forward,side)=>[cx+Math.cos(r)*forward-Math.sin(r)*side,cy+Math.sin(r)*forward+Math.cos(r)*side];
      const poly=[project(near,-spread*near),project(far,-spread*far),project(far,spread*far),project(near,spread*near)];
      fctx.beginPath();poly.forEach(([x,y],i)=>i?fctx.lineTo(x,y):fctx.moveTo(x,y));fctx.closePath();const gr=fctx.createLinearGradient(cx,cy,540,cy);gr.addColorStop(0,'#afc9aa20');gr.addColorStop(1,'#95cab047');fctx.fillStyle=gr;fctx.fill();fctx.strokeStyle='#9ccdaf';fctx.lineWidth=2;fctx.stroke();
      const end=project(far,0);fctx.setLineDash([6,7]);fctx.strokeStyle='#b2cfb3aa';fctx.beginPath();fctx.moveTo(cx,cy);fctx.lineTo(...end);fctx.stroke();fctx.setLineDash([]);
      fctx.save();fctx.translate(cx,cy);fctx.rotate(r);fctx.fillStyle='#e8ce9c';fctx.fillRect(-22,-12,30,24);fctx.beginPath();fctx.moveTo(8,-8);fctx.lineTo(21,-15);fctx.lineTo(21,15);fctx.lineTo(8,8);fctx.closePath();fctx.fill();fctx.restore();
      let hits=0;
      dots.forEach((p,i)=>{
        const x=p.x+Math.sin(fTime*.7+i*.7)*8,y=p.y+Math.cos(fTime*.6+i)*6;
        const dx=x-cx,dy=y-cy,forward=dx*Math.cos(r)+dy*Math.sin(r),side=-dx*Math.sin(r)+dy*Math.cos(r);
        const hit=forward>=near&&forward<=far&&Math.abs(side)<=forward*spread;if(hit)hits++;if(fcull&&!hit)return;
        fctx.globalAlpha=hit?1:.4;
        const light=fctx.createRadialGradient(x-p.r*.35,y-p.r*.4,1,x,y,p.r);
        light.addColorStop(0,hit?'#fff0bf':'#a9b7b5');light.addColorStop(.55,hit?'#dca14d':'#6e8990');light.addColorStop(1,hit?'#79542e':'#273d48');
        fctx.fillStyle=light;fctx.beginPath();fctx.arc(x,y,p.r,0,Math.PI*2);fctx.fill();fctx.globalAlpha=1;
      });
      fctx.font='12px monospace';fctx.fillStyle=matchMedia('(prefers-color-scheme: dark)').matches?'#b9c6b5':'#899e8e';fctx.fillText('CAM',44,cy+35);
      fr.querySelector('[data-count]').value=t('可见 ','Visible ')+hits+' / '+dots.length;
    }
    function fFrame(now){fRaf=0;if(!fSeen||document.hidden||reduced.matches)return;if(now-fLast>70){fLast=now;fTime+=.075;fDraw();}fRaf=requestAnimationFrame(fFrame);}
    function fStart(){cancelAnimationFrame(fRaf);fRaf=0;if(fSeen&&!document.hidden&&!reduced.matches)fRaf=requestAnimationFrame(fFrame);}
    listen(fr,'input',e=>{if(e.target.matches('[data-angle]')){angle=+e.target.value;fr.querySelector('[data-ang]').value=angle+'°';}else{fov=+e.target.value;fr.querySelector('[data-deg]').value=fov+'°';}fDraw();});
    listen(fr.querySelector('[data-fc]'),'click',e=>{fcull=!fcull;e.currentTarget.setAttribute('aria-pressed',String(fcull));e.currentTarget.textContent=fcull?t('关闭剔除','Disable culling'):t('启用剔除','Enable culling');fDraw();});
    visible(fr,v=>{fSeen=v;fStart();});listen(document,'visibilitychange',fStart);listen(reduced,'change',fStart);fDraw();

    const controls=document.querySelector('#controls');
    const note=document.createElement('p');note.className='sky-demo-note';note.innerHTML=t('上方的网页实验复现了相机移动、视野筛选与三种地图规模。 <a href="#tile-lab">返回交互地图 ↗</a>','The web study above reconstructs camera movement, visibility selection and three map sizes. <a href="#tile-lab">Try the interactive map ↗</a>');controls.querySelector('.case-lead').after(note);
    const ref=document.createElement('details');ref.className='sky-reference';ref.innerHTML=`<summary>${t('补充观看：OpenGL 视锥剔除参考录像（12 秒）','Optional reference: OpenGL frustum culling (12 seconds)')}</summary><p>${t('用户提供的三维参考录像，用于补充理解视锥；不代表 SkyTiles 的真实实机运行。点击展开才会加载。','Provided 3D reference footage, not SkyTiles gameplay. Loads only when expanded.')}</p><div data-video-slot></div>`;camera.append(ref);
    listen(ref,'toggle',()=>{const slot=ref.querySelector('[data-video-slot]');if(ref.open&&!slot.firstChild){const v=document.createElement('video');v.controls=true;v.playsInline=true;v.preload='none';v.width=1192;v.height=656;v.src='../assets/skytiles/frustum-reference.mp4';slot.append(v);}else if(!ref.open){slot.querySelector('video')?.pause();}});

    const footage=document.createElement('section');
    footage.id='footage';
    footage.style.cssText='margin:40px 0;scroll-margin-top:30px';
    footage.innerHTML=`<h2 style="font:normal clamp(24px,3vw,36px) var(--serif)">${t('实机录像','Gameplay footage')}</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,305px),1fr));gap:22px;margin-top:20px"></div>`;
    for(const [src,title,caption] of [
      ['skytiles/maps-clean',t('地图切换与重排 · 22 秒','Map changes · 22 s'),t('观察地图切换时瓦片密度的变化。后半段用暖棕色遮住了画面边缘。','Watch the tile density change. The edges are masked in brown in the second half.')],
      ['sky-film/camera',t('相机移动与回正 · 10 秒','Camera movement · 10 s'),t('留意两侧露出的天空，观察地图如何回到视窗中央。','Follow the sky at the edges as the map returns to the centre.')]
    ]){
      const fig=document.createElement('figure');fig.style.cssText='margin:0;min-width:0';
      fig.innerHTML=`<video controls playsinline preload="none" poster="../assets/skytiles/tile-world.png" aria-label="${title}" style="display:block;width:100%;aspect-ratio:4/3;object-fit:contain;background:#312821;border-radius:10px" src="../assets/${src}.mp4"></video><figcaption style="margin-top:12px;line-height:1.7"><strong>${title}</strong><br><span style="color:var(--muted);font-size:13px">${caption}</span></figcaption>`;
      footage.querySelector('div').append(fig);
    }
    document.querySelector('#overview').after(footage);
    const jump=document.createElement('a');jump.href='#footage';jump.textContent=t('观看实机录像 ↓','Watch gameplay ↓');jump.style.cssText='display:inline-block;margin-top:18px;text-decoration:underline;text-underline-offset:5px';
    lab.before(jump);
    const onAtlas=()=>{draw();comicDraw();};listen(atlas,'load',onAtlas);if(atlas.complete)onAtlas();
    cleanup=()=>{stop();cancelAnimationFrame(fRaf);clearInterval(comicTimer);listeners.forEach(fn=>fn());observers.forEach(o=>o.disconnect());};
  });
})();
