// Interactive editor and the project-index cover share one numerical model.
(() => {
  'use strict';
  const M=window.CurveSurface,V=window.SurfaceView;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const profiles=['parabola','quartic','wave'];
  const defaults=()=>({row:8,lambda:3,profile:'parabola',lift:.3,bending:false,pinned:false,custom:null});
  const camera=()=>({pitch:.49,yaw:.52,hot:-1,wire:true,heat:false});
  let state=defaults(), pose=camera(),dispose=()=>{}, still=false;
  window.addEventListener('portfolio-motion',e=>{still=e.detail.paused});
  function mount({detail:{lang}}){
    dispose();
    const hero=document.querySelector('.case-hero');
    if(!hero||document.body.dataset.project!=='mesh')return;
    const t=(en,zh)=>lang==='zh'?zh:en;
    const stage=document.createElement('section');
    stage.className='cg-editor';
    stage.setAttribute('aria-label',t('Curve editor','曲线编辑器'));
    const controls=[
      ['lift',t('Lift','抬升量'),-.6,.6,.01],['row',t('Grid row','网格行'),1,15,1],
      ['lambda',t('Smoothness','平滑权重'),.1,20,.1]
    ];
    stage.innerHTML=`
    <div class="cg-left">
      <div class="cg-scene">
        <canvas tabindex="0" role="application" aria-describedby="cg-tip" aria-label="${t('Surface editor. Arrows orbit. Plus and minus change lift.','曲面编辑。方向键旋转，增减键调节抬升量。')}"></canvas>
        <div class="cg-dims">17 × 17 &nbsp; / &nbsp; 512 ${t('TRIANGLES','个三角面')}</div>
        <button type="button" class="cg-motion"></button>
        <span class="cg-legend"></span>
      </div>
      <p class="cg-tip" id="cg-tip">${t('Pull an orange point up or down. Drag elsewhere to orbit.','上下拖动橙色节点改变曲线，拖动空白处旋转视角。')}</p>
      <div class="cg-meters">${[t('Curve error','曲线误差'),t('Edge drift','边界漂移'),t('Peak offset','最大位移')].map((s,i)=>'<div>'+s+'<output data-read="'+i+'"></output></div>').join('')}</div>
    </div>
    <div class="cg-controls">
      <div class="cg-mode" role="group" aria-label="${t('Curve profile','目标曲线')}">
        ${[t('Parabola','抛物线'),t('Quartic','四次曲线'),t('Wave','正弦波')].map((v,i)=>'<button type="button" data-shape="'+profiles[i]+'">'+v+'</button>').join('')}
      </div>
      ${controls.map(([key,title,min,max,step])=>'<label class="cg-slider">'+title+'<output data-num="'+key+'"></output><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" data-key="'+key+'"></label>').join('')}
      <div class="cg-mode" role="group" aria-label="${t('Smoothing model','平滑模型')}">
        <button type="button" data-penalty="0">${t('Edge tension','边张力')}</button>
        <button type="button" data-penalty="1">${t('Laplacian bending','拉普拉斯弯曲')}</button>
      </div>
      <div class="cg-switches">
        <label><input type="checkbox" data-lock> ${t('Pin edges','固定边界')}</label>
        <label><input type="checkbox" data-heat> ${t('Heatmap','热力图')}</label>
        <label><input type="checkbox" data-wire> ${t('Wire','线框')}</label>
      </div>
      <button type="button" class="cg-example">${t('Try an overshoot','试试边缘过冲')} <span>↗</span></button>
      <div class="cg-bottom"><button type="button" class="cg-reset">${t('Reset','重置')}</button><button type="button" class="cg-export">${t('Export OBJ ↓','导出 OBJ ↓')}</button></div>
    </div>`;
    const q=s=>stage.querySelector(s),all=s=>[...stage.querySelectorAll(s)];
    const canvas=q('canvas'),ctx=canvas.getContext('2d');
    if(!ctx)return;
    const old=hero.querySelector('.mesh-studio');
    if(old){
      const ext=document.createElement('details');
      ext.className='cg-legacy'; ext.id='pixel-fit';
      ext.innerHTML='<summary>'+t('A second experiment · fit a curve from pixels','另一个实验 · 从像素误差拟合曲线')+'</summary>';
      ext.append(old);
      document.querySelector('#derivation')?.before(ext);
    }
    hero.replaceChildren(stage);
    hero.classList.add('cg-hero');
    const parts=controls.map(([key])=>[key,q('[data-key="'+key+'"]'),q('[data-num="'+key+'"]')]);
    let edit,view,solve,layout,drag,frame=0,visible=false,auto=!reduced.matches,clock=0,prev=0;
    let w=0,h=0;
    function draw(){
      if(!w||!h||!edit)return;
      view=V.draw(ctx,w,h,edit,pose);
    }
    function resize(){
      w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
      const scale=Math.min(2,devicePixelRatio||1);
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
      ctx.setTransform(scale,0,0,scale,0,0);draw();
    }
    function sync(){
      const key=[state.row,state.lambda,state.bending,state.pinned].join('/');
      if(layout!==key){solve=M.factor(state);layout=key;}
      const target=state.custom||M.target(state.profile,state.lift);
      edit=solve(target);
      [edit.error,edit.drift,edit.peak].forEach((value,i)=>{q('[data-read="'+i+'"]').value=value.toFixed(5)});
      for(const [k,input,out] of parts){
        input.value=state[k];out.value=k==='lift'&&state.custom?t('Freehand','自由曲线'):state[k].toFixed(k==='lift'?2:k==='lambda'?1:0);
      }
      for(const b of all('[data-shape]'))b.setAttribute('aria-pressed',String(!state.custom&&b.dataset.shape===state.profile));
      for(const b of all('[data-penalty]'))b.setAttribute('aria-pressed',String(!!Number(b.dataset.penalty)===state.bending));
      q('[data-lock]').checked=state.pinned;q('[data-wire]').checked=pose.wire;q('[data-heat]').checked=pose.heat;
      q('.cg-legend').textContent=pose.heat?t('Blue · down     Orange · up','蓝色下沉     橙色抬升'):t('●  Guide curve','●  目标曲线');
      draw();
    }
    function spin(time){
      frame=0;
      if(!auto||!visible||document.hidden||reduced.matches||still)return;
      if(time-prev>40){
        const dt=Math.min(.09,(time-prev)/1000);prev=time;clock+=dt;
        pose.yaw+=dt*.15*Math.cos(clock*.45);draw();
      }
      frame=requestAnimationFrame(spin);
    }
    function motor(){
      cancelAnimationFrame(frame);
      q('.cg-motion').textContent=auto&&!reduced.matches&&!still?t('Ⅱ  Pause orbit','Ⅱ  暂停旋转'):t('↻  Orbit','↻  自动旋转');
      q('.cg-motion').hidden=reduced.matches||still;
      if(auto&&visible&&!document.hidden&&!reduced.matches&&!still){prev=performance.now();frame=requestAnimationFrame(spin);}
    }
    const stop=()=>{auto=false;motor()};
    const observe=new ResizeObserver(resize);observe.observe(canvas);
    const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;motor()});io.observe(canvas);
    document.addEventListener('visibilitychange',motor);
    window.addEventListener('portfolio-motion',motor);
    reduced.addEventListener('change',motor);
    q('.cg-motion').onclick=()=>{auto=!auto;motor()};
    for(const [key,input] of parts)input.oninput=()=>{stop();state[key]=Number(input.value);if(key==='lift')state.custom=null;sync()};
    for(const b of all('[data-shape]'))b.onclick=()=>{stop();state.profile=b.dataset.shape;state.custom=null;sync()};
    for(const b of all('[data-penalty]'))b.onclick=()=>{stop();state.bending=b.dataset.penalty==='1';sync()};
    q('[data-lock]').onchange=e=>{stop();state.pinned=e.target.checked;sync()};
    q('[data-wire]').onchange=e=>{pose.wire=e.target.checked;sync()};
    q('[data-heat]').onchange=e=>{pose.heat=e.target.checked;sync()};
    q('.cg-example').onclick=()=>{stop();state={...defaults(),row:2,bending:true,pinned:true,lambda:20};pose={...camera(),pitch:.35,yaw:.98,heat:true};sync()};
    q('.cg-reset').onclick=()=>{stop();state=defaults();pose=camera();sync()};
    q('.cg-export').onclick=()=>{
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([M.obj(edit)],{type:'text/plain;charset=utf-8'}));
      a.download='curve-row-'+state.row+'.obj';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    };
    function point(e){
      const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];
    }
    function closest(x,y){
      if(!view)return -1;
      let id=-1,distance=clamp(w/27,14,24);
      for(let i=1;i<16;i++){
        const [u,v]=view.handles[i],d=Math.hypot(u-x,v-y);
        if(d<distance){distance=d;id=i;}
      }
      return id;
    }
    canvas.onpointerdown=e=>{
      if(!view||drag||e.button!==0)return;
      stop();const [x,y]=point(e);canvas.setPointerCapture(e.pointerId);
      pose.hot=closest(x,y);
      drag={x,y,yaw:pose.yaw,pitch:pose.pitch,idx:pose.hot,start:edit.target.slice(),unit:view.vertical,id:e.pointerId};
      canvas.style.cursor=drag.idx<0?'grabbing':'ns-resize';draw();
    };
    canvas.onpointermove=e=>{
      const [x,y]=point(e);
      if(!drag){
        const hit=closest(x,y);
        if(hit!==pose.hot){pose.hot=hit;canvas.style.cursor=hit<0?'grab':'ns-resize';draw()}
        return;
      }
      if(e.pointerId!==drag.id)return;
      if(drag.idx<0){
        pose.yaw=drag.yaw+(x-drag.x)*.009;
        pose.pitch=clamp(drag.pitch+(y-drag.y)*.007,.1,1.3);draw();
      }else{
        const lift=(drag.y-y)/drag.unit;
        state.custom=drag.start.map((v,i)=>i===0||i===16?0:clamp(v+lift*Math.exp(-.32*(i-drag.idx)**2),-.65,.65));
        sync();
      }
    };
    canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{
      if(drag&&e.pointerId===drag.id){drag=null;pose.hot=-1;canvas.style.cursor='grab';draw()}
    };
    canvas.onpointerleave=()=>{if(!drag&&pose.hot!==-1){pose.hot=-1;draw()}};
    canvas.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','+','=','-'].includes(e.key))return;
      e.preventDefault();stop();
      if(e.key==='ArrowLeft'||e.key==='ArrowRight')pose.yaw+=e.key==='ArrowLeft'?-.13:.13;
      else if(e.key==='ArrowDown'||e.key==='ArrowUp')pose.pitch=clamp(pose.pitch+(e.key==='ArrowDown'?-.1:.1),.1,1.3);
      else{state.custom=null;state.lift=clamp(state.lift+(e.key==='-'?-.05:.05),-.6,.6)}
      sync();
    };
    sync();resize();motor();
    dispose=()=>{cancelAnimationFrame(frame);io.disconnect();observe.disconnect();document.removeEventListener('visibilitychange',motor);reduced.removeEventListener('change',motor);window.removeEventListener('portfolio-motion',motor)};
  }
  window.addEventListener('portfolio-language',mount);
  // A real solve in the home grid, with exactly the same topology as the editor.
  const stopCover={};
  window.mountCurveCover=(canvas,slot='grid')=>{
    stopCover[slot]?.();if(!canvas)return;
    const ctx=canvas.getContext('2d');if(!ctx)return;
    const angle=camera();
    let solve, slowFrames=0;
    angle.cutout=slot==='hero';
    let visible=false,frame=0,time=0,prev=0,hover=0,height=0,aimX=0,aimY=0;
    function draw(){
      const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
      if(!visible||document.hidden)return;
      solve??=M.factor({bending:true,pinned:true});
      angle.thumbnail=w<480||slowFrames>=4;
      const ratio=Math.min(1.4,devicePixelRatio||1);
      if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
        canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
      }
      const lift=.48*Math.cos(time*.7),wave=.46*Math.sin(time*.7);
      const points=M.target('quartic',lift).map((v,i)=>v+wave*M.basis('wave',i)+height*M.basis('parabola',i));
      angle.yaw=.59+Math.sin(time*.35)*.42+hover*.96;
      const t0=performance.now();
      V.draw(ctx,w,h,solve(points),angle);
      if(!angle.thumbnail)slowFrames=Math.max(0,slowFrames+(performance.now()-t0>14?1:-1));
    }
    function tick(now){
      if(!visible||document.hidden||reduced.matches||still)return;
      if(now-prev>(angle.cutout?40:62)){time+=Math.min(.1,(now-prev)/1000);prev=now;hover+=(aimX-hover)*.22;height+=(aimY-height)*.22;draw();}
      frame=requestAnimationFrame(tick);
    }
    function sync(){cancelAnimationFrame(frame);if(visible&&!document.hidden){draw();prev=performance.now();if(!reduced.matches&&!still)frame=requestAnimationFrame(tick)}}
    const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()});io.observe(canvas);
    const resize=new ResizeObserver(draw);resize.observe(canvas);
    const link=canvas.closest('a');
    link.onpointermove=e=>{
      if(reduced.matches||still)return;
      const bounds=link.getBoundingClientRect();
      aimX=(e.clientX-bounds.left)/bounds.width-.5;aimY=(.5-(e.clientY-bounds.top)/bounds.height)*.67;
    };
    link.onpointerleave=()=>{aimX=aimY=0};
    window.addEventListener('portfolio-motion',sync);document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
    stopCover[slot]=()=>{io.disconnect();resize.disconnect();cancelAnimationFrame(frame);window.removeEventListener('portfolio-motion',sync);document.removeEventListener('visibilitychange',sync);reduced.removeEventListener('change',sync)};
  };
  const cover=document.querySelector('#cg-hero-canvas');
  if(cover)window.mountCurveCover(cover,'hero');
})();
