(() => {
  let dispose = () => {};
  window.addEventListener('portfolio-language', ({detail:{lang}}) => {
    dispose();
    const t = (zh,en) => lang==='zh'?zh:en;
    const top = document.querySelector('.case-top');
    const title=top.querySelector('h1');
    title.textContent='SkyTiles';
    top.querySelector('.case-summary').textContent=t('一扇视窗，三种尺度。地图越过屏幕边缘后，哪些瓦片还需要画？','One viewport, three map sizes. Which tiles still need drawing beyond the edge of the screen?');
    const study=document.createElement('figure');
    study.className='sky-study';
    study.innerHTML=`<canvas width="680" height="360" aria-label="${t('瓦片总图、相机视窗与范围剔除示意','Diagram of the tile world, camera and visibility test')}"></canvas>
    <figcaption><div class="sky-tools"><button data-size="32">32 × 32</button><button data-size="128">128 × 128</button><button data-size="1024">1024 × 1024</button></div>
    <button class="sky-cull">${t('演示视野剔除','Show culling')}</button></figcaption><p class="sky-readout" aria-live="polite"></p>`;
    top.append(study);
    const canvas=study.querySelector('canvas'),ctx=canvas.getContext('2d');
    const atlas=new Image();atlas.src='../assets/projects/skytiles-map-original.webp';
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let size=32, extent=32, shift=0, mask=0, raf=0, live=true;
    function draw(){
      const w=680,h=360, tile=9, world=extent*tile;
      const cx=w/2+shift*62,cy=h/2-shift*28;
      const left=cx-world/2, upper=cy-world/2;
      const lens={x:cx-72-shift*62,y:cy-49.5+shift*28,w:144,h:99};
      ctx.fillStyle='#17252b';ctx.fillRect(0,0,w,h);ctx.imageSmoothingEnabled=false;
      const beginX=Math.max(0,Math.floor(-left/tile)),beginY=Math.max(0,Math.floor(-upper/tile));
      for(let y=beginY;y<extent&&upper+y*tile<h;y++)for(let x=beginX;x<extent&&left+x*tile<w;x++){
        const px=left+x*tile,py=upper+y*tile;
        const hit=px<lens.x+lens.w && px+tile>lens.x && py<lens.y+lens.h && py+tile>lens.y;
        const sx=(x*3+y*7)%29,sy=(y*5+x)%21;
        ctx.globalAlpha=hit?1:.78*(1-mask);
        if(ctx.globalAlpha>.005){
          if(atlas.complete&&atlas.naturalWidth)ctx.drawImage(atlas,58+sx*32,68+sy*32,31,31,px,py,tile+.1,tile+.1);
          else {ctx.fillStyle=['#b97d5d','#98afbe','#735a5d'][(x+y)%3];ctx.fillRect(px,py,tile,tile);}
        }
      }
      ctx.globalAlpha=1;ctx.strokeStyle='#fff3ce';ctx.lineWidth=2;ctx.strokeRect(lens.x,lens.y,lens.w,lens.h);
      ctx.fillStyle='#fff3ce';ctx.font='14px monospace';ctx.fillText('CAM',lens.x,lens.y-7);
      // Same-size camera footprint on a normalised overview of the entire world.
      ctx.fillStyle='#17252b';ctx.fillRect(12,12,98,95);
      ctx.strokeStyle='#889c9c';ctx.lineWidth=1;ctx.strokeRect(22,20,76,76);
      const k=76/extent;
      ctx.fillStyle='#f3bd88';ctx.fillRect(22+(lens.x-left)/tile*k,20+(lens.y-upper)/tile*k,Math.max(2,16*k),Math.max(2,11*k));
    }
    atlas.onload=()=>{if(live)draw();};
    function animate(s,c,m){
      cancelAnimationFrame(raf);const a=extent,b=shift,d=mask,start=performance.now();
      function frame(now){
        const p=reduced?1:Math.min(1,(now-start)/900),u=p*p*(3-2*p);
        extent=Math.exp(Math.log(a)+(Math.log(s)-Math.log(a))*u);
        shift=b+(c-b)*u;mask=d+(m-d)*u;draw();
        if(p<1)raf=requestAnimationFrame(frame);
      }
      frame(start);
    }
    let culled=false;
    function update(){
      study.querySelectorAll('[data-size]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.size)===size)));
      study.querySelector('.sky-cull').setAttribute('aria-pressed',String(culled));
      study.querySelector('.sky-readout').textContent=t('比例示意 · ','Scale study · ')+size+' × '+size+t(' 格。',' tiles. ')+(culled?t('仅绘制与取景框相交的瓦片。','Only tiles intersecting the camera are drawn.'):t('左上的小窗显示相机占整张地图的比例。','The inset shows the camera footprint in the full world.'));
      animate(size,culled?1:0,culled?1:0);
    }
    study.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.size)size=Number(b.dataset.size);else culled=!culled;update();};
    update();dispose=()=>{live=false;cancelAnimationFrame(raf);};
    const camera=document.querySelector('#camera');
    camera.querySelector('.case-lead').textContent=t('Tab 在 32×32 和 1024×1024 两张地图间切换，R 读入 128×128 地图。切换后，相机目标移到新地图中心。在小地图按 C 会记住当前位置、回到中心并启用边界限制；再按一次，恢复之前的位置。','Tab switches between the 32×32 and 1024×1024 maps. R loads the 128×128 map. Each switch targets the new map centre. On the small map, C remembers the camera position, recentres it and enables bounds. Press C again to restore the saved position.');
    function film(section,name,poster,heading,caption){
      const f=document.createElement('figure');f.className='sky-film';
      f.innerHTML=`<h3>${heading}</h3><video controls playsinline preload="none" poster="../assets/projects/${poster}.webp" aria-label="${heading}" src="../assets/sky-film/${name}.mp4"></video><figcaption>${caption}</figcaption>`;
      section.querySelector('.case-lead').after(f);
    }
    film(camera,'camera','skytiles-before',t('按 C，找回地图中心','C brings the centre back'),t('实机录像 · 先看地图边缘露出的背景，再留意回正后两侧的留白。','Project footage · Watch the exposed background at the edge, then the margins after recentring.'));
    film(document.querySelector('#pipeline'),'culling','skytiles-frustum-original',t('观察视野边缘','Watch the viewport edge'),t('实机录像 · 大地图先检查相机附近的区块，再逐瓦片判断其矩形是否与相机范围相交。F 切换剔除开关，启用后 G 可切换收紧边界的效果。','Project footage · Nearby chunks are selected first, then tile rectangles are tested against camera bounds. F toggles culling; with it enabled, G toggles the inset bounds.'));
    film(document.querySelector('#controls'),'maps','skytiles-map-original',t('连续看一次地图操作','Map controls in motion'),t('实机录像节选 · 留意瓦片、地图边缘和背景三者的相对位置。','Gameplay excerpt · Follow the tiles, the map boundary and the background as the view changes.'));
  });
})();
