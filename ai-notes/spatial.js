'use strict';
function registerSpatial({add,t,range,select,svg,txt,line,dot,rect,poly,n,clamp,labs,lessonNotes}){
 const skin={plane:'#d4e5d2',grid:'#759288',line:'#247a69',ink:'#254a41',coral:'#a84636',gold:'#8b5e16',blue:'#386baa'};
 const v=(view,w=660,h=332,scale=51)=>{
   const θ=(view.yaw??-36)*Math.PI/180, φ=(view.pitch??32)*Math.PI/180;
   return ([x,y,z])=>{
    const X=Math.cos(θ)*x-Math.sin(θ)*y,D=Math.sin(θ)*x+Math.cos(θ)*y;
    const Y=Math.sin(φ)*D-Math.cos(φ)*z, Z=Math.cos(φ)*D+Math.sin(φ)*z;
    const k=12/(12+Z);
    return [w*.49+X*scale*k,h*.56+Y*scale*k,Z];
   };
 };
 const points=(p,arr)=>arr.map(pt=>p(pt).slice(0,2).map(u=>u.toFixed(1)).join(',')).join(' ');
 const stroke=(p,arr,c,width=1,opacity=1,dash='')=>`<polyline points="${points(p,arr)}" fill="none" stroke="${c}" stroke-width="${width}" opacity="${opacity}"${dash?' stroke-dasharray="'+dash+'"':''} stroke-linecap="round" stroke-linejoin="round"/>`;
 const surface=(p,arr,fill,edge='none',opacity=1)=>`<polygon points="${points(p,arr)}" fill="${fill}" stroke="${edge}" stroke-width=".5" opacity="${opacity}"/>`;
 const mark=(p,pt,r,c,glow=false)=>{const [x,y]=p(pt);return `<circle cx="${x}" cy="${y}" r="${glow?r+5:r}" fill="${c}" opacity="${glow?.18:1}"/>`+(glow?`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`:'');};
 const label=(p,pt,name,c=skin.ink)=>{const [x,y]=p(pt);return `<text x="${x+6}" y="${y-7}" class="spatial-label" style="fill:${c}">${name}</text>`;};
 const frame=(inside,alt,badge,two=false)=>svg(`<defs><radialGradient id="spatial-bg"><stop stop-color="#faf6ea"/><stop offset="1" stop-color="#ece9da"/></radialGradient></defs><rect width="660" height="332" rx="8" fill="url(#spatial-bg)"/>${inside}<text x="19" y="24" class="spatial-label" style="fill:#325c50">${badge}</text>${two?'':'<path d="M25 303h48m-48 0v-18m0 18l13-12" stroke="#5c8676" stroke-width="1.2" fill="none" opacity=".6"/>'}`,alt,660,332);
 const grid=(p,extent=3,z=-.8)=>{
   let out=surface(p,[[-extent,-extent,z],[extent,-extent,z],[extent,extent,z],[-extent,extent,z]],skin.plane,skin.grid,.55);
   for(let j=-extent;j<=extent;j+=.5){out+=stroke(p,[[-extent,j,z],[extent,j,z]],skin.grid,.7,.48);out+=stroke(p,[[j,-extent,z],[j,extent,z]],skin.grid,.7,.48);}
   return out;
 };
 const cameraControls=()=>[range('yaw',t('水平旋转','Turn left / right'),-170,170,1,-36),range('pitch',t('俯视角度','Tilt'),10,72,1,32)];
 function arrow(p,a,b,c,w=2.4){
   const [x,y]=p(a),[u,z]=p(b),θ=Math.atan2(z-y,u-x);
   return stroke(p,[a,b],c,w)+`<path d="M${u-8*Math.cos(θ-.43)} ${z-8*Math.sin(θ-.43)}L${u} ${z} L${u-8*Math.cos(θ+.43)} ${z-8*Math.sin(θ+.43)}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
 }
 const h=(x,y)=>(x*x+x*y+y*y)*.27;
 function landscape(view,useGradient=false){
   const {x,y,axis,eta}=view, p=v(view,660,332,45), scene=view.__scene||{};
   const bound=2.45, step=bound*2/24, cells=[];
   const pt=(x,y)=>[x,y,h(x,y)];
   for(let i=0;i<24;i++)for(let j=0;j<24;j++){
      const a=-bound+i*step,b=-bound+j*step, verts=[pt(a,b),pt(a+step,b),pt(a+step,b+step),pt(a,b+step)];
      const z=p(pt(a+step/2,b+step/2))[2], height=h(a+step/2,b+step/2);
      const light=clamp(43+height*4+(a-b)*1.05,41,70);
      cells.push([z,surface(p,verts,`hsl(${165-height*4},42%,${light}%)`,'#a7d0b37e',.96)]);
   }
   let a=grid(p,3,-.86)+cells.sort((a,b)=>b[0]-a[0]).map(x=>x[1]).join('');
   const start=pt(x,y);
   if(!useGradient){
    const u=scene.slice??1,tangentAmount=scene.tangent??1,at=axis?y:x;
    if(u>.001){
      const slice=Array.from({length:61},(_,i)=>{const s=at+(-bound+i/60*bound*2-at)*u;return axis?pt(x,s):pt(s,y);});
      const floor=slice.slice().reverse().map(([x,y])=>[x,y,-.83]);
      a+=surface(p,[...slice,...floor],skin.gold,'none',.16)+stroke(p,slice,skin.gold,3,.97);
    }
    a+=stroke(p,[start,[x,y,-.84]],skin.gold,1.3,.64,'4 5');
    const m=(axis?x+2*y:2*x+y)*.27;
    const tangent=d=>axis?[x,y+d,start[2]+d*m]:[x+d,y,start[2]+d*m];
    if(tangentAmount>.001)a+=stroke(p,[tangent(-.66*tangentAmount),tangent(.66*tangentAmount)],skin.coral,3.2);
    a+=mark(p,start,5,skin.coral,true);
   }else{
    const gx=2*x+y,gy=x+2*y,len=Math.hypot(gx,gy), nx=x-eta*gx,ny=y-eta*gy;
    const scale=len?Math.min(.24,1.2/len):0;
    const u=scene.up??1,d=scene.update??1,up=pt(x+gx*scale*u,y+gy*scale*u),end=pt(clamp(x+(nx-x)*d,-bound,bound),clamp(y+(ny-y)*d,-bound,bound));
    if(len>.001){
       if(u>.005)a+=arrow(p,start,up,skin.coral);
       if(d>.005)a+=arrow(p,start,end,skin.gold)+mark(p,end,5,skin.gold,true);
    }
    a+=mark(p,start,5,skin.ink,true);
   }
   const badge=useGradient?t('3D / 梯度与更新（高度已缩放）','3D / GRADIENT & UPDATE · SCALED HEIGHT'):t('3D / 曲面剖切（高度已缩放）','3D / SURFACE SLICE · SCALED HEIGHT');
   a+=`<text x="22" y="326" class="spatial-label" style="fill:#325c50">${useGradient?t('朱色：上坡 · 金色：更新','CORAL: UPHILL · GOLD: UPDATE'):t('金色：选中的截面 · 朱色：切线','GOLD: SLICE · CORAL: TANGENT')}</text>`;
   return frame(a,useGradient?t('可旋转的损失曲面、梯度箭头和参数更新','Rotatable loss surface and its gradient and update arrows'):t('可旋转的二元曲面，金色截面与朱色切线','Rotatable two-variable surface with a gold slice and coral tangent'),badge);
 }
 for(const id of ['partial','gradient']){
   const lab=labs.find(x=>x.id===id), flat=lab.render;
   lab.controls=[...lab.controls,...cameraControls(),select('flat',t('图形视角','Display'),[t('旋转 3D','Rotatable 3D'),t('2D 对照图','2D comparison')])];
   lab.spatial=true;
   lab.render=values=>{
    const [alt,readout]=flat(values),scene=values.__scene;
    const waiting=id==='partial'&&scene&&(scene.tangent??1)<.96;
    const pending=scene?.slice<.05?t('先锁住一个坐标，观察朱色点。','Hold one coordinate and locate the coral point.'):t('金色截面保留没动的坐标。','Every point on the gold section shares the fixed coordinate.');
    return [values.flat?alt:landscape(values,id==='gradient'),waiting?pending:readout];
   };
 }
 function cameraView(values,mode){
   const p=v(values,660,332,53),z=-.8;
   const {base,depth,shift=0}=values, scene=values.__scene||{};
   const activeRays=scene.rays??3,reveal=scene.reveal??1;
   const L=[-base*1.08,-2.1,0],R=[base*1.08,-2.1,0],py=.2+depth*.23,k=(py-L[1])/3.22;
   const P=mode==='epi'?[L[0]+k*(.24-L[0]),py,.76*k]:[shift*.65,py,.76];
   const colorL=skin.blue,colorR=skin.gold;
   let a=grid(p,3,z);
   const plane=(cam,c,name,index)=>{
     const [x,y]=cam, yy=y+.63, left=x-.56,right=x+.56,bottom=-.38,top=.45,B=[[left,yy,bottom],[right,yy,bottom],[right,yy,top],[left,yy,top]];
     a+=surface(p,B,c,c,.22);
     a+=B.map(q=>stroke(p,[cam,q],c,1,.53)).join('');
     a+=mark(p,cam,5,c,true)+ label(p,[x,y-.2,.23],name,c);
     const alpha=(yy-cam[1])/(P[1]-cam[1]),hit=cam.map((v,i)=>v+alpha*(P[i]-v));
     if(mode==='epi'&&activeRays>=2) a+=stroke(p,[[left,yy,hit[2]],[right,yy,hit[2]]],c,2.6,.9*reveal);
     if(activeRays>=index){const u=activeRays===index?reveal:1; const end=cam.map((q,i)=>q+(P[i]-q)*u); a+=stroke(p,[cam,end],c,2,.9,'5 4');if(u>=alpha)a+=mark(p,hit,4,c,true);}
   };
   if(mode==='epi'&&activeRays>=2)a+=surface(p,[L,R,P],skin.gold,skin.gold,.15*reveal);
   plane(L,colorL,'C₁',1);plane(R,colorR,'C₂',2);
   a+=stroke(p,[L,R],skin.ink,1,.62)+label(p,P,'P')+mark(p,P,6,skin.coral,true);
   if(mode==='sfm'&&activeRays>=3){
     const D=[-1.1,1.52,.17];
     a+=stroke(p,[D,D.map((q,i)=>q+(P[i]-q)*reveal)],skin.line,2,.9,'5 4')+mark(p,D,6,skin.line,true)+label(p,D,'C₃',skin.line);
     [[-.38,1.18,.24],[.64,2.25,.37],[1.22,1.41,.62],[-.95,2.1,.71]].forEach(q=>{a+=mark(p,q,3,skin.line);a+=stroke(p,[D,q],skin.line,.7,.25);});
   }
   return frame(a,t('可旋转的相机中心、像平面和投影射线','Rotatable camera centres, image planes and projection rays'),mode==='epi'?t('3D / 极平面与极线','3D / EPIPOLAR PLANE'):mode==='sfm'?t('3D / 多帧观测（相机位置为示意）','3D / MULTI-VIEW OBSERVATIONS · ILLUSTRATIVE POSES'):t('3D / 两台相机与同一个点','3D / TWO CAMERAS, ONE POINT'));
 }
 const stereo=labs.find(x=>x.id==='stereo'),flatStereo=stereo.render;
 stereo.controls=[...stereo.controls,...cameraControls(),select('flat',t('图形视角','Display'),[t('3D 投影射线','3D rays'),t('2D 数值示意','2D numerical view')])];stereo.spatial=true;
 stereo.render=o=>{const [flat,read]=flatStereo(o);return [o.flat?flat:cameraView(o,'stereo'),read];};
 const ref=t('CV / 机器学习 / 几何建模课堂主题','CV / ML / geometry course topics');
 function extra(group,id,short,title,lead,controls,formula,meaning,source,render,steps,question,spatial=false){
   add(id,short,title,lead,controls,formula,meaning,source||ref,render);
   Object.assign(labs.at(-1),{group,spatial});
   if(steps)lessonNotes[id]={steps,quiz:question};
 }
 const step=(a,b,c,d,e)=>[t(a,b),t(c,d),e];
 extra('cv','epipolar',t('极线与匹配','Epipolar geometry'),t('为什么匹配只用沿一条线找？','Why can the search follow just one line?'),
 t('拖动物点，把眼睛沿左相机的射线往前后挪。右图里可能对应的位置，不是铺满整张图，而是落在它的极线上。','Move the scene point along the left viewing ray. Candidate matches in the right image are constrained to its epipolar line.'),
 [range('base',t('基线','Baseline'),.25,1.6,.05,.9),range('depth',t('点的深度','Point depth'),1,9,.1,4),...cameraControls()],
 'ℓ₂ = F x₁ · x₂ᵀ F x₁ = 0',
 t('x₁、x₂ 是图像的齐次坐标。F 把左图的一点映成右图的一条线。满足方程的是候选，不是保证匹配。两相机已校正时，极线通常是水平的。','x₁ and x₂ are homogeneous image coordinates. F maps a point in the first image to a line in the second. Lying on it does not guarantee a match. In rectified stereo the epipolar lines are normally horizontal.'),
 'INF573 · Stereo, Dense Matching and MultiView Stereo',
 o=>[cameraView(o,'epi'),t('金色面经过两台相机和物点。它切到像平面的地方，就是极线。','The gold plane contains both camera centres and the scene point. Its intersections with the image planes are the epipolar lines.')],
 [step('一个像素只给一条射线','One pixel gives a ray','单看左图，只知道点在相机中心射出去的某条线上，不知道它在这条线上多远。','From the left image alone, the point could lie anywhere along a ray from the camera centre.','x₁ → a set of possible 3D points'),step('把整条射线投到右图','Project the ray into the right image','这条射线与右相机中心共同决定一个平面。平面切开右侧像平面，就得到一条候选线。','The ray and the right camera centre define a plane. Its intersection with the right image plane gives a line of candidates.','ℓ₂ = F x₁'),step('再比较候选的外观','Compare appearance along the line','稠密匹配要对许多像素做这件事。重复纹理、遮挡或光照变化仍会让匹配不确定。','Dense matching applies the search to many image points. Repeated textures, occlusion, and lighting changes can make it ambiguous.','matching cost → disparity → depth')],
 [t('极线上的点一定就是正确匹配吗？','Does a point on the line have to be the match?'),t('不一定。极线给出几何约束，通常还要比较外观或用其他视角交叉验证。','No. The line is a geometric constraint. Use appearance or more views to disambiguate.')],true);
 extra('cv','sfm',t('运动恢复结构','Structure from motion'),t('照片拍出来，相机的位置却不知道','The photos exist, but where were the cameras?'),
 t('把手机绕着物体拍几张图。对上重复出现的特征，估计相机位姿和空间点，再把它们一起调到能最好地解释所有照片。','Move a camera around an object. Match recurring features, estimate camera poses and scene points, then adjust them jointly to explain the images.'),
 [range('base',t('视点间距','View separation'),.3,1.8,.1,1.1),range('depth',t('景深','Depth'),1,8,.1,3.5),range('shift',t('物点横向位置','Point position'),-1.8,1.8,.1,.2),...cameraControls()],
 'Bundle adjustment: minimize Σᵢⱼ ‖xᵢⱼ − π(Pᵢ, Xⱼ)‖²',
 t('π 是把 3D 点 Xⱼ 通过相机 Pᵢ 投影回照片的函数。误差量的是投影与实际观察到的像素点有多远。这里展示约束，不运行真实 SfM。','π projects a 3D point Xⱼ through camera Pᵢ. The error measures the image distance between the reprojection and the observed point. This illustrates the constraints rather than running SfM.'),
 'INF573 · Structure from Motion',
 o=>[cameraView(o,'sfm'),t('每个颜色代表一个视点。虚线是对同一个空间点的观测方向，散点代表其他可跟踪特征。','Colours identify viewpoints. Dashed rays observe the same scene point. The other dots stand for tracked features.')],
 [step('先找能追踪的特征','Track repeatable features','不是拿整张像素图硬对。先找在多个视角下都能认出来的角点或图案。','Find corners or patterns recognizable in more than one image instead of comparing whole pictures at once.','feature tracks xᵢⱼ'),step('估计位姿，再三角测量','Estimate pose, then triangulate','相机位姿和 3D 点都未知。常见流程先用两视图建立初始几何，再加入其他相机和更多点。','Both poses and scene points are unknown. A typical pipeline initializes from two views, then adds cameras and points.','estimate Pᵢ , triangulate Xⱼ'),step('一起压低重投影误差','Refine them together','把点投回各张图，再调相机和点的位置。没有已知尺寸的普通单目图像，通常还不知整个场景的绝对尺度。','Reproject points into each frame and adjust both the cameras and points. Ordinary monocular images alone generally lack absolute scale.','min over {Pᵢ, Xⱼ}')],
 [t('SfM 和已校正的双目，起点差在哪？','How does SfM differ from the rectified stereo lab?'),t('双目实验先知道相机几何，SfM 还得从图像估计相机位姿。','Stereo in this lab starts from known camera geometry. SfM estimates the poses from the images.')],true);
 extra('cv','dense-match',t('稠密匹配与歧义','Dense matching'),t('几种偏移都很像，模型怎么选？','What if several offsets look equally good?'),
 t('下面用一维亮度条代替一小行像素。拖动候选视差，看匹配代价怎么变化。重复的格纹最容易产生假答案。','These brightness strips stand in for a row of pixels. Change the candidate disparity and inspect the matching cost. Repeated texture makes false matches easy.'),
 [select('pattern',t('纹理','Texture'),[t('有明显特征','Distinctive feature'),t('重复条纹','Repeating stripes')]),range('d',t('候选视差','Candidate disparity'),0,6,1,2)],
 'SAD(d) = Σᵢ |L(i) − R(i−d)|',
 t('SAD 是绝对差之和。低代价只是外观更像，不直接证明对应正确。真正的稠密匹配还会聚合支持区域、过滤不可靠结果并处理遮挡。','SAD sums absolute differences. A low cost means similar appearance, not necessarily correct correspondence. Dense methods also aggregate evidence and handle unreliable and occluded matches.'),
 'INF573 · Stereo, Dense Matching and MultiView Stereo',
 ({pattern,d})=>{
 const a=pattern?[1,7,1,7,1,7,1,7,1,7,1,7,1,7]:[0,1,1,2,9,7,3,1,5,7,8,3,1,0];
 const ref=a.slice(6,12), target=Array.from({length:12},(_,i)=>a[i+2]??0);
 const cost=k=>ref.reduce((z,x,i)=>z+Math.abs(x-target[6+i-k]),0);
 let out=txt(25,22,t('参考窗口','Reference window'))+txt(25,81,t('候选窗口','Candidate window'))+txt(25,145,t('视差 → 匹配代价','Disparity → matching cost'));
 [ref,target.slice(6-d,12-d)].forEach((row,j)=>{row.forEach((x,i)=>{out+=`<rect x="${113+i*49}" y="${31+j*59}" width="42" height="31" class="tile" rx="4" fill="var(--accent)" fill-opacity="${.08+x*.071}"/>`+txt(134+i*49,52+j*59,x,'small','middle');});});
 for(let i=0;i<=6;i++){const c=cost(i);out+=rect(119+i*43,202-c*1.25,26,Math.max(2,c*1.25),d===i?'bar2':'bar')+txt(132+i*43,218,i,'small','middle');}
 return [svg(out,t('两行窗口和各视差的匹配代价','Two image windows and matching cost by disparity')),t(`候选视差 ${d}，SAD = ${cost(d)}。`,`Candidate disparity ${d}: SAD = ${cost(d)}.`)];
 });
 extra('geometry','point-surface',t('点云与隐式重建','Points to a surface'),t('一把散点，怎么变成一个表面？','How can points imply a surface?'),
 t('在同一个合成球体上看三种表示：扫描点、点的法向，再看隐式方程定义的表面。对比它们各自保留了什么。','Compare three representations on a synthetic sphere: samples, sample normals, and the surface defined by an implicit equation.'),
 [select('view',t('显示','Representation'),[t('采样点','Samples'),t('点和法向','Samples and normals'),t('隐式等值面','Implicit isosurface')],2),range('density',t('采样数量','Sample count'),22,100,1,64),...cameraControls()],
 'Sphere demonstration: F(p) = ‖p − c‖² − r² · surface where F(p)=0',
 t('这个场是已知公式。真实重建要从稀疏、带噪声的样本和法向推断场。课件中的 Poisson 方法用定向点的法向信息构建方程，不是简单拟合一个球。','Here the field is known. Real reconstruction estimates it from sparse, noisy samples and normals. The Poisson method uses oriented normals to build an equation; it is not simply sphere fitting.'),
 'INF574 · Surface Reconstruction',
 ({view,density,yaw,pitch})=>{
  const p=v({yaw,pitch},660,332,58), c=[0,0,.75],r=1.51;
  const on=(θ,φ)=>[r*Math.sin(φ)*Math.cos(θ),r*Math.sin(φ)*Math.sin(θ),c[2]+r*Math.cos(φ)];
  let a=grid(p,3,-1.01);
  if(view===2){const f=[];for(let i=0;i<28;i++)for(let j=0;j<16;j++){const θ=i*Math.PI/14,φ=j*Math.PI/16, q=[on(θ,φ),on(θ+Math.PI/14,φ),on(θ+Math.PI/14,φ+Math.PI/16),on(θ,φ+Math.PI/16)];
    const depth=p(on(θ,φ))[2],l=clamp(41+12*Math.cos(θ)+13*Math.cos(φ),22,63);
    f.push([depth,surface(p,q,`hsl(167,49%,${l}%)`,'#9bdbb06b',.96)]);
  }a+=f.sort((a,b)=>b[0]-a[0]).map(x=>x[1]).join('');}
  const apts=Array.from({length:density},(_,i)=>on(i*2.399963,Math.acos(1-2*(i+.5)/density)));
  a+=apts.sort((a,b)=>p(b)[2]-p(a)[2]).map(pt=>{const front=p(pt)[2]<p(c)[2];return (view!==2||front?mark(p,pt,view===2?2.5:3.5,skin.gold):'')+(view===1?stroke(p,[pt,pt.map((n,i)=>c[i]+(n-c[i])*1.2)],skin.line,1.3,.8):'');}).join('');
  return [frame(a,t('球体的点云、法向和解析等值面','3D point samples, normals and analytical isosurface'),t('3D / 采样、法向与等值面','3D / SAMPLES, NORMALS & ISOSURFACE')),t(`当前取 ${density} 个样本。切换到点和法向，观察每条短线所指的局部方向。`,`${density} samples. Choose “Samples and normals” to see the local orientation of each point.`)];
 },[step('点不带完整表面','Points do not define a complete surface','扫描给的是离散观测。点之间怎么连接、哪里是孔洞，一开始都不确定。','A scan gives discrete observations. Connectivity and holes are not known at first.','samples pᵢ'),step('法向提供朝向','Normals add local orientation','法向描述每个点附近的朝向。定向一致的法向可以帮助判断物体的里外。','Normals describe local orientation. Consistently oriented normals help infer inside and outside.','oriented samples (pᵢ,nᵢ)'),step('取等值面的边界','Extract an isosurface','隐式表示找的是满足某个数值的所有位置。这里以零为界，外部平方距离更大。','An implicit surface collects all locations with a chosen field value. Here zero is the boundary and the outside has a larger squared distance.','F(p)=0')],[t('增加球面样本，真的在重新拟合球吗？','Do more samples refit the sphere here?'),t('没有。这个例子里球的公式固定，改变的是你看到了多少观测点。','No. The sphere equation is fixed here. You only change how many observations are drawn.')],true);
 extra('geometry','smoothing',t('拉普拉斯平滑','Laplacian smoothing'),t('让一个点向它的邻居靠拢','Move each point toward its neighbours'),
 t('这条轮廓故意有锯齿。拖动迭代次数，观察降噪的同时，整体轮廓也可能往里缩。','This outline is deliberately jagged. Increase the iterations and watch smoothing reduce the noise, but also shrink the outline.'),
 [range('iters',t('迭代次数','Iterations'),0,22,1,6),range('strength',t('移动比例','Move fraction'),0,.9,.05,.5)],
 'pᵢ(new) = pᵢ + λ · (mean(neighbours) − pᵢ)',
 t('这是均匀权重的二维类比，每轮同时更新所有点。曲面上可使用与局部几何相关的权重；简单反复平滑通常会收缩并磨掉细节。','This 2D analogy uses uniform weights and simultaneous updates. On surfaces the weights can depend on local geometry. Repeated basic smoothing often shrinks shapes and removes details.'),
 'INF574 · Geometry Processing',
 ({iters,strength})=>{
 const a=Array.from({length:32},(_,i)=>{const θ=i*Math.PI/16,r=78+(i%2===0?20:-13)+8*Math.sin(i*1.77);return[280+1.63*r*Math.cos(θ),115+r*Math.sin(θ)];});let p=a;
 for(let k=0;k<iters;k++)p=p.map((v,i)=>v.map((x,j)=>x+strength*((p[(i+31)%32][j]+p[(i+1)%32][j])/2-x)));
 const ar=x=>Math.abs(x.reduce((s,v,i)=>{const q=x[(i+1)%x.length];return s+v[0]*q[1]-v[1]*q[0];},0))/2;
 return [svg(poly(a,'ghost',true)+poly(p,'curve',true)+p.map(([x,y])=>dot(x,y,2.7)).join(''),t('原始轮廓与平滑后的轮廓','Original and smoothed outlines')),t(`当前面积约为初始的 ${n(ar(p)/ar(a)*100,1)}%。虚线是原始轮廓。`,`Area is ${n(ar(p)/ar(a)*100,1)}% of the original. The dashed line is the initial outline.`)];
 });
 function meshStep(vertices,faces){
   const avg=arr=>[0,1,2].map(k=>arr.reduce((s,p)=>s+p[k],0)/arr.length),key=(a,b)=>a<b?a+','+b:b+','+a;
   const fp=faces.map(f=>avg(f.map(i=>vertices[i]))),records=new Map();
   const inc=vertices.map(()=>({f:[],e:new Set()}));
   faces.forEach((face,fi)=>face.forEach((a,i)=>{const b=face[(i+1)%face.length],k=key(a,b);inc[a].f.push(fi);inc[a].e.add(k);inc[b].e.add(k);if(!records.has(k))records.set(k,{a,b,fs:[]});records.get(k).fs.push(fi);}));
   const next=vertices.map((p,i)=>{
    const F=avg(inc[i].f.map(fi=>fp[fi])),R=avg([...inc[i].e].map(k=>{const e=records.get(k);return avg([vertices[e.a],vertices[e.b]]);}));
    const N=inc[i].f.length;return p.map((x,k)=>(F[k]+2*R[k]+(N-3)*x)/N);
   });
   const faceIds=fp.map(p=>next.push(p)-1);
   for(const e of records.values())e.id=next.push(avg([vertices[e.a],vertices[e.b],...e.fs.map(i=>fp[i])]))-1;
   return [next,faces.flatMap((f,fi)=>f.map((a,i)=>[a,records.get(key(a,f[(i+1)%f.length])).id,faceIds[fi],records.get(key(f[(i+f.length-1)%f.length],a)).id]))];
 }
 extra('geometry','mesh',t('曲面细分 3D','3D subdivision'),t('同一个立方体，怎么被磨圆？','How does subdivision round a cube?'),
 t('这次真正在三维网格上做 Catmull–Clark。切换轮数，看一个面变成四个，以及棱角如何在移动原顶点后变圆。','This lab applies Catmull–Clark to a real 3D mesh. Change the passes to see one face become four and corners round as old vertices move.'),
 [range('passes',t('细分轮数','Passes'),0,3,1,2),...cameraControls()],
 'Face point = mean(face vertices) · Closed edge point = mean(2 endpoints, 2 adjacent face points) · P′ = (F + 2R + (n−3)P) / n',
 t('F 是相邻面点的均值，R 是相邻旧边中点的均值。最后用旧顶点、新边点和新面点拼出四边形。此处只有闭合立方体，没有处理网格边界或折痕规则。','F averages adjacent face points, and R averages the midpoints of adjacent old edges. Old vertices, edge points and face points define the new quads. This closed cube demo does not apply boundary or crease rules.'),
 'INF574 · Subdivision Surfaces',
 ({passes,yaw,pitch})=>{
 const original=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
 const originFaces=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
 let verts=original,faces=originFaces;for(let i=0;i<passes;i++)[verts,faces]=meshStep(verts,faces);
 const p=v({yaw,pitch},660,332,71);
 const mesh=faces.map(f=>{
  const q=f.map(i=>verts[i]),m=[0,1,2].map(k=>q.reduce((s,x)=>s+x[k],0)/q.length);
  const z=p(m)[2],light=clamp(39+(m[2]*16-m[0]*12+m[1]*5),19,68);
  return[z,surface(p,q,`hsl(168,43%,${light}%)`,'#c3f6dd75')];
 }).sort((a,b)=>b[0]-a[0]).map(x=>x[1]).join('');
 const cage=passes?originFaces.map(f=>stroke(p,[...f,f[0]].map(i=>original[i]),skin.gold,.8,.37,'3 4')).join(''):'';
 return [frame(grid(p,3,-1.05)+mesh+cage,t('可旋转的 Catmull–Clark 细分立方体','Rotatable Catmull–Clark subdivided cube'),t('3D / 四边形细分','3D / QUAD SUBDIVISION')),t(`第 ${passes} 轮：${verts.length} 个顶点，${faces.length} 个面。金色虚线是原来的控制笼。`,`Pass ${passes}: ${verts.length} vertices, ${faces.length} faces. Dashed gold lines show the original control cage.`)];
 },null,null,true);
 extra('ml','qkv',t('Transformer 的 Q / K / V','Transformer Q / K / V'),t('Q 负责问，K 负责对，V 负责给内容','Q asks, K matches, V contributes'),
 t('改变查询向量的方向，看哪把钥匙最对得上。连接越粗，权重越大，最右边的值向量就越影响结果。','Turn the query vector. The best aligned key gets the thickest connection, so its value vector affects the output more.'),
 [range('angle',t('查询方向（度）','Query direction (degrees)'),-180,180,1,30),range('sharp',t('查询幅度','Query scale'),.5,5,.1,2.7)],
 'q·kᵢ ∝ cos(angle between vectors) · α = softmax(qKᵀ/√dₖ) · output = Σ αᵢvᵢ',
 t('K 的匹配分数只决定“看多少”，求和时乘的是 V。示例固定了三个小向量，不是对真实句子跑了一次模型。','Key scores determine how much to attend, but the weighted sum uses the values. These are fixed toy vectors, not an actual model pass over a sentence.'),
 'Transformers & Intro to LLMs',
 ({angle,sharp})=>{
 const rad=angle*Math.PI/180,q=[Math.cos(rad)*sharp,Math.sin(rad)*sharp],keys=[[1,0],[-.5,.866],[-.5,-.866]],values=[[1,.1],[.2,1],[-.65,.25]];
 const scores=keys.map(k=>(q[0]*k[0]+q[1]*k[1])/Math.sqrt(2)),e=scores.map(Math.exp),sum=e.reduce((a,b)=>a+b),w=e.map(z=>z/sum);
 const out=[0,1].map(j=>w.reduce((s,α,i)=>s+α*values[i][j],0));
 let p=txt(51,23,'Q')+txt(230,23,'K')+txt(455,23,'V')+dot(71,112,25)+line(71,112,71+q[0]*7,112-q[1]*7,'tangent');
 [57,109,161].forEach((y,i)=>{p+=`<path d="M97 112 Q163 ${y} 220 ${y} H443" fill="none" stroke="var(--accent)" stroke-width="${1+w[i]*10}" opacity=".65"/>`+rect(220,y-17,90,34,'pill')+txt(265,y+5,'K'+(i+1)+' · '+n(w[i]*100,0)+'%','','middle')+rect(447,y-17,70,34,'pill')+txt(482,y+5,'V'+(i+1),'','middle');});
 return [svg(p,t('查询、键和各值的注意力权重','Query, keys and attention weights for values')),t(`输出向量 = (${n(out[0])}, ${n(out[1])})。`,`Output vector = (${n(out[0])}, ${n(out[1])}).`)];
 });
 extra('ml','optimizer',t('优化器与动量','Optimizers and momentum'),t('加了动量，参数走哪条路？','What path does momentum take?'),
 t('在狭长的损失地形里比较 SGD 和动量。学习率不变时，动量可以加速，有时也会冲过头。','Compare SGD and momentum in a narrow loss valley. At the same learning rate, momentum can speed things up or overshoot.'),
 [select('mode',t('方法','Method'),['SGD',t('动量','Momentum')]),range('lr',t('学习率','Learning rate'),.01,.34,.01,.17),range('steps',t('步数','Steps'),1,36,1,14)],
 '∇L=(0.7x, 5y) · vₜ=βvₜ₋₁+∇L(wₜ) · wₜ₊₁=wₜ−ηvₜ',
 t('动量这里使用 β=.75 的未归一化速度。Adam 还按梯度的一阶与二阶矩估计调节步长。AdamW 则把权重衰减与梯度更新分开，不是本图正在跑的方法。','Momentum uses an unnormalized velocity with β=.75 here. Adam also adapts steps using first and second moment estimates. AdamW decouples weight decay from the gradient update, and is not simulated in this lab.'),
 'DL Optimization and hyperparameter tuning',
 ({mode,lr,steps})=>{
 const X=x=>280+x*65,Y=y=>111-y*45;
 let x=-3.45,y=1.6,u=0,v=0,ps=[[X(x),Y(y)]];
 for(let i=0;i<steps;i++){u=(mode?.75*u:0)+.7*x;v=(mode?.75*v:0)+5*y;x-=lr*u;y-=lr*v;ps.push([X(clamp(x,-3.9,3.9)),Y(clamp(y,-2.2,2.2))]);}
 const rings=[.75,1.35,2,2.8,3.55].map(r=>`<ellipse cx="280" cy="111" rx="${r*65}" ry="${r*Math.sqrt(.7/5)*45}" class="contour"/>`).join('');
 return [svg(rings+poly(ps,'trace')+ps.map((p,i)=>dot(...p,i===ps.length-1?5:2.8,'signal')).join(''),t('优化轨迹落在狭长等高线上','Optimizer trajectory on elongated contours')),t(`第 ${steps} 步，损失 ${n(.35*x*x+2.5*y*y,4)}。可在相同步数下切回 SGD 比对。`,`Step ${steps}: loss ${n(.35*x*x+2.5*y*y,4)}. Switch back to SGD to compare.`)];
 });
 extra('ml','gan',t('GAN 与模式坍塌','GAN and mode collapse'),t('只会画一种像真的图，还够吗？','Is one convincing kind of sample enough?'),
 t('把真实数据想成两个散开的簇。生成样本如果只扑向其中一簇，单看一张可能很像，整体却少了一类。','Think of the real data as two clusters. A generator that produces only one can fool you on individual samples while missing a whole mode.'),
 [range('cover',t('第二种模式的生成比例','Share of the second mode'),0,.5,.025,.15),range('spread',t('生成样本离散程度','Generator spread'),.25,1.6,.05,.7)],
 'G(z) → generated sample · D(x) → realness score · coverage ≠ single-sample quality',
 t('这是分布玩具，不训练 GAN。真实 GAN 里判别器提供学习信号；模式坍塌是生成分布对真实分布覆盖不足的典型故障。','This is a distribution toy, not GAN training. A GAN uses a discriminator as a learning signal; mode collapse is poor coverage of the data distribution.'),
 'Deep Learning · Autoencoders, VAEs and GANs',
 ({cover,spread})=>{
 let a=txt(25,24,t('绿：真实样本　朱：生成样本','Green: real samples · Red: generated samples'));
 for(let i=0;i<45;i++){const x=(i%2?390:174)+Math.sin(i*1.57)*38,y=118+Math.cos(i*.83)*47;a+=dot(x,y,3,'accent');}
 for(let i=0;i<40;i++){const x=(i<Math.round(cover*40)?390:174)+Math.sin(i*1.29+.3)*38*spread,y=118+Math.cos(i*.74+.5)*48*spread;a+=dot(x,y,3.6,'signal');}
 return [svg(a,t('真实簇和生成样本的覆盖','Real clusters and generated coverage')),t(`40 个生成样本中，${Math.round(cover*40)} 个被分到右边那一簇。`,`Of 40 generated samples, ${Math.round(cover*40)} are placed in the cluster on the right.`)];
 });
 extra('ml','vision-models',t('ResNet 与 ViT','ResNet and ViT'),t('图片要经过残差块，还是被切成小片？','Residual blocks or image patches?'),
 t('切换两种模型看它们的基本结构。残差块给输入一条直达路线，ViT 则把分块后的图像交给注意力。','Compare two basic structures. A residual block gives its input a shortcut; a ViT sends image patches to attention.'),
 [select('mode',t('结构','Architecture'),['ResNet','ViT']),range('size',t('贴片边长（单位）','Patch side (units)'),1,4,1,2),range('gain',t('残差示例 F(x)','Toy residual F(x)'),-1,2,.1,.5)],
 'Residual: y = x + F(x) · ViT: n = (H/p) × (W/p) for divisible sizes',
 t('这里是 12×12 的整除示例，patch 展平后还会做投影并加上位置信息。残差是相加，不是把两个向量并排拼接。','Here a 12×12 image divides evenly. A ViT projects flattened patches and incorporates positional information. A residual addition adds values; it does not concatenate two vectors.'),
 'Deep Learning for Images · ResNets and Vision Transformers',
 ({mode,size,gain})=>{
 let p='';
 if(!mode){p=rect(30,87,94,46,'pill')+rect(235,87,94,46,'pill')+rect(435,87,92,46,'pill')+txt(77,114,'x = 1','','middle')+txt(282,114,'F(x) = '+n(gain,1),'','middle')+txt(481,114,'y = '+n(1+gain,1),'','middle')+line(124,110,235,110,'curve')+line(329,110,435,110,'curve')+poly([[124,100],[158,43],[400,43],[435,100]],'trace')+txt(280,36,t('不改输入的捷径','Identity shortcut'),'','middle');}
 else {const m=12/size;for(let y=0;y<m;y++)for(let x=0;x<m;x++)p+=`<rect x="${37+x*142/m}" y="${33+y*142/m}" width="${140/m}" height="${140/m}" class="tile" fill="var(--accent)" fill-opacity="${.1+((x*3+y*5)%6)*.095}"/>`;p+=line(185,105,284,105,'curve')+txt(303,89,m*m+' '+t('块','patches'))+txt(303,113,t('投影 + 位置 → 注意力','Projection + position → attention'));}
 return [svg(p,t('残差路径或 ViT 图像分块','Residual path or ViT patch diagram')),mode?t(`每边 ${12/size} 块，共 ${(12/size)**2} 个图像贴片，不计额外 token。`,`${12/size} per side, or ${(12/size)**2} image patches, excluding extra tokens.`):t(`保留输入 1，再把 F(x)=${n(gain,1)} 加进去，输出 ${n(1+gain,1)}。`,`Keep the input 1 and add F(x)=${n(gain,1)}, giving ${n(1+gain,1)}.`)];
 });
 extra('ml','noise',t('扩散与加噪','Diffusion and noise'),t('一张图怎样逐步变成噪声？','How does an image turn into noise?'),
 t('增加噪声比例。左侧一直是干净参考，右侧用同一组噪声展示不同阶段，你可看到形状何时被淹没。','Turn up the noise. The clean input stays on the left; the right shows different stages using the same noise samples.'),
 [range('noisy',t('噪声强度','Noise level'),0,1,.01,.52)],
 'xₜ = √ᾱₜ x₀ + √(1−ᾱₜ) ε · ε ~ N(0,I)',
 t('演示把 1−ᾱ 当作滑块。前向加噪容易算，学会反向还原则要训练去噪模型。本图不运行生成模型，拖回去只是重新计算同一个公式。','The control is 1−ᾱ. Forward noising is easy to compute; reversing it requires a trained denoiser. This demo does not run one. Moving the slider back recomputes the same equation.'),
 'Deep Learning for Images · Diffusion',
 ({noisy})=>{
 const frac=x=>x-Math.floor(x);let a=txt(55,21,t('干净输入','Clean input'))+txt(339,21,t('前向加噪','Forward noising'));
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){
  const i=y*16+x,k=Math.hypot((x-7.5)/1.2,y-7.5);const clean=k<5.7&&k>2.8?.92:.16;
  const ε=Math.sqrt(-2*Math.log(Math.max(.00001,frac(Math.sin(i*73.133+7)*18713.43))))*Math.cos(6.28318*frac(Math.sin(i*45.11+5)*57263.3));
  const val=Math.sqrt(1-noisy)*clean+Math.sqrt(noisy)*ε;
  [clean,val].forEach((n,j)=>{const l=clamp(20+n*70,6,96);a+=`<rect x="${55+282*j+x*10}" y="${32+y*10}" width="10" height="10" fill="hsl(157,30%,${l}%)"/>`;});
 }
 return [svg(a,t('干净图像与同一图像的前向噪声','Clean image and the same image with forward noise')),t(`噪声强度 ${n(noisy*100,0)}%。把它拉到 100%，输入信号系数变成 0。`,`Noise level ${n(noisy*100,0)}%. At 100%, the coefficient of the clean input is zero.`)];
 });
 extra('ml','forecast',t('AR / MA / ARIMA','AR / MA / ARIMA'),t('前几步到底是“值”，还是“误差”？','Past values or past errors?'),
 t('固定同一组扰动，切换 AR、MA 和带差分思想的例子。AR 从过去的值回看，MA 从过去的误差回看。','Keep the same shocks and compare AR, MA, and an integrated example. AR looks back at past values; MA looks back at past errors.'),
 [select('mode',t('过程','Process'),['AR(1)','MA(1)','ARIMA(1,1,0)']),range('coef',t('系数','Coefficient'),-.85,.95,.05,.55)],
 'AR(1): yₜ = φ yₜ₋₁ + εₜ · MA(1): yₜ = εₜ + θ εₜ₋₁ · ARIMA(1,1,0): Δyₜ = φ Δyₜ₋₁ + εₜ',
 t('MA 里的误差不是简单地把最近观测平均。这里生成三个随机过程的固定样本，不做参数拟合，也没有宣称预测效果。','MA is not an average of recent observed values. This generates fixed sample paths, without fitting parameters or claiming forecast quality.'),
 'Deep Learning for Time Series',
 ({mode,coef})=>{
 const e=Array.from({length:44},(_,i)=>Math.sin(i*2.4)*1.2+Math.cos(i*.53)*.46+(i===12?3:0));
 let v=0,sum=0;const y=e.map((x,i)=>{v=mode===1?x+coef*(e[i-1]??0):coef*v+x;sum+=v;return mode===2?sum:v;});
 const lo=Math.min(...y,...e)-.4,hi=Math.max(...y,...e)+.4,X=i=>28+i*500/43,Y=z=>191-(z-lo)/(hi-lo)*150;
 return [svg(line(28,Y(0),528,Y(0))+poly(e.map((p,i)=>[X(i),Y(p)]),'ghost')+poly(y.map((p,i)=>[X(i),Y(p)]))+txt(27,23,t('虚线：共同扰动 ε　实线：过程的样本','Dashed: shared shocks · Solid: simulated sample')),t('三种时序过程及共同扰动','Time series processes and shared shocks')),t(`系数 ${n(coef)}，最后一个值为 ${n(y.at(-1))}。虚线从未换过。`,`Coefficient ${n(coef)}. Final value ${n(y.at(-1))}. The dashed shocks stayed fixed.`)];
 });
 return {hero:()=>landscape({x:.9,y:.65,axis:1,yaw:-48,pitch:39},false)};
}
