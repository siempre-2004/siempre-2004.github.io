(() => {
  let dispose = () => {};
  const N=17, focal=315, pitch=.47;
  const c=Math.cos(pitch), s=Math.sin(pitch);
  function project(x,z,h,yaw) {
    const u=x*Math.cos(yaw)+z*Math.sin(yaw), depth=-x*Math.sin(yaw)+z*Math.cos(yaw);
    const v=c*h+s*depth, d=3.2+c*depth-s*h;
    return [320+focal*u/d,202-focal*v/d,
      focal*u*s/(d*d),-focal*(c*d+s*v)/(d*d)];
  }
  function init(){
    return {w:[.65,-.4,-.92,.53],b:[-.35,.2,.6,-.5],v:[.14,-.08,.17,.12],bias:-.12};
  }
  function forward(net,x){
    const a=net.w.map((w,j)=>Math.tanh(w*x+net.b[j]));
    return {a,h:net.bias+a.reduce((sum,y,j)=>sum+y*net.v[j],0)};
  }
  function target(x,height){return height*(1-x*x);}
  function evaluate(net,height,yaw,step){
    const g={w:[0,0,0,0],b:[0,0,0,0],v:[0,0,0,0],bias:0};
    let sum=0;
    for(let i=0;i<N;i++){
      const x=i/8-1, base=.08*Math.sin(Math.PI*x), {a,h}=forward(net,x);
      const [u,v,du,dv]=project(x,0,base+h,yaw),[tu,tv]=project(x,0,base+target(x,height),yaw);
      const ru=u-tu,rv=v-tv;
      sum+=ru*ru+rv*rv;
      const delta=(ru*du+rv*dv)/(N*focal*focal);
      g.bias+=delta;
      a.forEach((value,j)=>{
        g.v[j]+=delta*value;
        const hidden=delta*net.v[j]*(1-value*value);
        g.w[j]+=hidden*x;g.b[j]+=hidden;
      });
    }
    if(step){
      for(const k of ['w','b','v'])net[k]=net[k].map((v,j)=>v-step*g[k][j]);
      net.bias-=step*g.bias;
    }
    return Math.sqrt(sum/N);
  }
  function mount({detail:{lang}}){
    dispose();
    const t=(zh,en)=>lang==='zh'?zh:en, q=s=>document.querySelector(s);
    const hero=q('.case-hero'),top=q('.case-top');
    if(!hero||hero.querySelector('.mesh-studio'))return;
    top.querySelector('h1').textContent=t('线框里的反向传播','Backpropagation in wireframe');
    top.querySelector('.eyebrow').textContent=t('数字几何 / 计算机视觉 / 基础神经网络','Digital geometry / Computer vision / Neural networks');
    top.querySelector('.case-summary').textContent=t('能只看一条曲线在画面里的误差，就把曲面抬到合适的高度吗？','Can a curve’s error in an image tell us how far to lift a surface?');
    const lab=document.createElement('section');lab.className='mesh-studio';
    lab.innerHTML=`<div class="mesh-scene"><canvas width="640" height="320" aria-label="${t('三角网格、目标曲线和当前预测','Triangle mesh, target curve and prediction')}"></canvas><div class="mesh-key"><span>${t('目标','Target')}</span><span>${t('预测','Prediction')}</span></div></div>
    <div class="mesh-console"><h2>${t('把误差压到 2 px','Get below 2 px')}</h2><p>${t('改一改目标高度，先走一步，再观察连续回传怎样拉动整张网格。','Change the target height. Take a single step, then train continuously to pull the mesh into place.')}</p>
    <label>${t('目标高度','Target lift')} <input type="range" min="0.15" max=".75" step=".05" value=".5" data-height></label>
    <label>${t('相机角度','Camera angle')} <input type="range" min="-40" max="40" value="25" data-camera></label>
    <div class="mesh-actions"><button data-step>${t('回传一步','Step once')}</button><button data-run></button><button data-reset>${t('重置权重','Reset weights')}</button></div>
    <output></output><div class="mesh-signal" aria-hidden="true">θ　→　h　→　π　→　ℒ</div></div>`;
    hero.replaceChildren(lab);
    const canvas=lab.querySelector('canvas'),ctx=canvas.getContext('2d');
    let net=init(),height=.5,yaw=25*Math.PI/180,steps=0,raf=0,running=false;
    function draw(){
      const dpr=Math.min(window.devicePixelRatio||1,2);
      const width=Math.max(320,Math.round(canvas.clientWidth*dpr));
      if(canvas.width!==width){canvas.width=width;canvas.height=Math.round(width*.5);}
      ctx.setTransform(canvas.width/640,0,0,canvas.height/320,0,0);ctx.clearRect(0,0,640,320);
      ctx.translate(320,172);ctx.scale(1.55,1.55);ctx.translate(-320,-190);
      const line=(a,b,col,w)=>{ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke();};
      const grid=[];
      for(let j=0;j<N;j++){
        const z=j/8-1,row=[];
        for(let i=0;i<N;i++){
          const x=i/8-1;
          row.push(project(x,z,.08*Math.sin(Math.PI*x)*Math.cos(Math.PI*z)+forward(net,x).h*(1-z*z)**2,yaw));
        }
        grid.push(row);
      }
      for(let j=0;j<N;j++)for(let i=0;i<N;i++){
        const p=grid[j][i];if(i)line(p,grid[j][i-1],'#78afa7',.85);
        if(j)line(p,grid[j-1][i],'#588682',.85);
        if(i&&j)line(grid[j-1][i],grid[j][i-1],'#3d6466',.55);
      }
      let last;
      for(let i=0;i<N;i++){
        const x=i/8-1,b=project(x,0,.08*Math.sin(Math.PI*x)+target(x,height),yaw),a=grid[8][i];
        if(i){line(last,b,'#ffc08b',2);line(grid[8][i-1],a,'#a3ffef',2);}
        if(i%2===0){ctx.setLineDash([2,4]);line(a,b,'#cf9985',1);ctx.setLineDash([]);ctx.fillStyle='#ffc08b';ctx.fillRect(b[0]-2,b[1]-2,4,4);}
        last=b;
      }
      const rmse=evaluate(net,height,yaw,0);
      lab.querySelector('output').value='RMSE '+rmse.toFixed(2)+' px　·　'+steps+' '+t('步','steps')+(rmse<2?'　✓':'');
      lab.querySelector('[data-run]').textContent=running?t('暂停','Pause'):t('连续训练','Train');
      lab.querySelector('.mesh-signal').classList.toggle('training',running);
      lab.querySelector('.mesh-signal').textContent=running?'∂ℒ/∂θ　←　∂h　←　∂π　←　ℒ':'θ　→　h　→　π　→　ℒ';
    }
    function update(){evaluate(net,height,yaw,4);steps++;}
    function halt(){running=false;cancelAnimationFrame(raf);}
    let prev=0;
    function loop(now){
      if(now-prev>=35){prev=now;for(let k=0;k<24;k++)update();if(evaluate(net,height,yaw,0)<1.9)halt();draw();}
      if(running)raf=requestAnimationFrame(loop);
    }
    lab.querySelector('[data-height]').oninput=e=>{height=Number(e.target.value);draw();};
    lab.querySelector('[data-camera]').oninput=e=>{yaw=Number(e.target.value)*Math.PI/180;draw();};
    lab.querySelector('[data-step]').onclick=()=>{halt();update();draw();};
    lab.querySelector('[data-run]').onclick=()=>{if(running)halt();else{running=true;raf=requestAnimationFrame(loop);}draw();};
    lab.querySelector('[data-reset]').onclick=()=>{halt();net=init();steps=0;draw();};
    const observer=new ResizeObserver(draw);observer.observe(canvas);dispose=()=>{halt();observer.disconnect();};draw();
    const math=document.createElement('section');math.className='mesh-notes';math.id='derivation';
    const blocks=[
      [t('几何表示：顶点、面和边','Representation: vertices, faces and edges'),
       'V ∈ ℝ²⁸⁹ˣ³,　F ∈ ℕ⁵¹²ˣ³,　D = V′ − V',
       t('17 × 17 个采样点给出 289 个顶点，每个方格拆成两个三角面。原型的曲线索引 C 取中间一行；平滑项沿水平和垂直边 E 比较相邻位移。','A 17 × 17 grid gives 289 vertices, with two faces per cell. The prototype uses the middle row for curve indices C and horizontal and vertical edges E for displacement smoothing.')],
      [t('原型求解：三项损失','Prototype: three competing costs'),
       'ℒgeo = 40 MSE(V′C, T) + 40 MSE(DB, 0) + λ MSE(∇E D, 0)',
       t('B 是固定边界的索引，T 是编辑后的目标曲线。边差分 (∇E D)ᵢⱼ = Dᵢ − Dⱼ 抑制相邻位移的突变。仓库用 Adam 更新当前网格的 D，共 180 步。','B indexes fixed boundary vertices and T is the edited curve. The edge difference Dᵢ − Dⱼ penalises abrupt changes between neighbours. Adam updates this mesh’s displacements for 180 steps.')],
      [t('视觉测量：透视投影','Image measurement: perspective projection'),
       'p = R P + t　　π(p) = (f X/Z + cₓ, cᵧ − f Y/Z)',
       t('网页挑战中，相机把三维顶点投到二维画面。虚线连接预测像素和目标像素。同样的三维位移在更远处产生更小的像素变化，单视图的低误差也不能唯一确定三维形状。','The camera projects a 3D vertex into the image. Dashes join each prediction to its target. The same displacement produces a smaller image shift at greater depth, and a single view cannot uniquely determine the surface.')],
      [t('反向传播：从像素回到权重','Backpropagation: pixels to weights'),
       'aⱼ = tanh(wⱼx + bⱼ)　　h = β + Σⱼ vⱼaⱼ\nrᵢ = π(pᵢ) − qᵢ　　ℒ = Σᵢ ‖rᵢ‖² / (2Nf²)\n∂ℒ/∂wⱼ = Σᵢ [rᵢᵀ Jπ(pᵢ) (∂pᵢ/∂hᵢ)] vⱼ(1 − aᵢⱼ²)xᵢ / (Nf²)',
       t('四个隐藏单元共享同一组权重，预测中线各点的高度。每次回传都对 17 个观测点累加梯度，再沿负梯度更新参数。读数显示像素 RMSE，训练损失按焦距归一化。像素误差取自 640 × 320 的参考成像平面。','Four hidden units share weights across the centreline. Each step accumulates gradients over 17 observations and updates the parameters by gradient descent. The readout is pixel RMSE; training uses a focal-length-normalised loss on a 640 × 320 reference image plane.')]
    ];
    const hh=document.createElement('h2');hh.textContent=t('从一个顶点追到一个梯度','Follow a vertex to its gradient');math.append(hh);
    for(const [name,formula,desc] of blocks){
      const section=document.createElement('div'),h=document.createElement('h3'),pre=document.createElement('pre'),p=document.createElement('p');
      h.textContent=name;pre.textContent=formula;p.textContent=desc;section.append(h,pre,p);math.append(section);
    }
    q('#overview').after(math);
    const link=document.createElement('a');link.href='#derivation';link.textContent=t('几何、投影与梯度','Geometry, projection & gradients');q('.case-sidebar nav a').after(link);
    const ref=document.createElement('a');ref.href='https://github.com/siempre-2004/BackpropCode-for-the-AI-Programming-Game/blob/main/BackProp.cpp';ref.textContent=t('另见我的 C++ 实现：Sigmoid 隐藏层与手写回传 ↗','Related C++ exercise: sigmoid units and manual backprop ↗');math.append(ref);
    top.querySelector('.case-back').after(Object.assign(document.createElement('small'),{className:'mesh-context',textContent:t('曲线引导网格编辑 · 网页教学实验','Curve-guided mesh editing · browser learning experiment')}));
  }
  window.addEventListener('portfolio-language',mount);
})();
