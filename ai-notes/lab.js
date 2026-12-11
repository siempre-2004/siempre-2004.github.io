'use strict';
const en=document.documentElement.lang==='en', t=(a,b)=>en?b:a, $=id=>document.getElementById(id);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg=(inner,label,w=560,h=225)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${inner}</svg>`;
const txt=(x,y,v,cl='',anchor='start')=>`<text x="${x}" y="${y}" class="${cl}" text-anchor="${anchor}">${esc(v)}</text>`;
const line=(x,y,x2,y2,cl='axis')=>`<path class="${cl}" d="M${x} ${y}L${x2} ${y2}"/>`;
const dot=(x,y,r=4,cl='accent')=>`<circle class="${cl}" cx="${x}" cy="${y}" r="${r}"/>`;
const rect=(x,y,w,h,cl='wash')=>`<rect class="${cl}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`;
const poly=(a,cl='curve',closed=false)=>`<path class="${cl}" d="${a.map((p,i)=>(i?'L':'M')+p[0]+' '+p[1]).join(' ')}${closed?'Z':''}"/>`;
const n=(x,k=2)=>Number(x).toFixed(k), clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const range=(id,title,min,max,step,value)=>({id,title,min,max,step,value});
const select=(id,title, options,value=0)=>({id,title,options,value});
const experiments=[];
function add(id,short,title,lead,controls,formula,explain,source,render){experiments.push({id,short,title,lead,controls,formula,explain,source,render});}
add('convolution',t('图像卷积','Convolution'),t('让小窗口扫过图像','Slide a window over an image'),t('每次只看 3×3 个像素。换个核，看看为什么同一张图能找出边缘，也能被抹平。','Look at just 3 × 3 pixels at a time. Switch kernels to see how the same image can be sharpened at an edge or smoothed.'),
 [range('x',t('窗口横向位置','Window position'),0,4,1,2),select('kind',t('卷积核','Kernel'),[t('找竖边','Vertical edge'),t('做平均','Average')]),select('pad','Padding',[t('补零','Zero padding'),t('不补','No padding')])],
 'out = Σ (pixel × weight) · output width = ⌊(W + 2P − K) / S⌋ + 1',
 t('这里步长 S = 1。图像任务里常说的卷积通常实际做互相关，即不翻转核。补零会让窗口可以盖到边界，也会改变边缘数值。','Stride is 1 here. What image models call convolution is often cross-correlation, without flipping the kernel. Zero padding lets the window cover the border and affects its numeric result.'),
 'Deep Learning for Images',
 ({x,kind,pad})=>{
 const pix=[[1,1,1,7,8],[1,2,2,7,9],[1,1,3,8,9],[2,2,3,7,8],[1,2,2,8,9]];
 const kernel=kind?Array(9).fill(1/9):[-1,0,1,-1,0,1,-1,0,1];
 const xx=pad?clamp(x,1,3):x;let sum=0,draw=txt(24,23,t('输入像素','Input pixels'))+txt(303,23,t('核权重','Kernel weights'))+txt(461,75,t('输出','Output'));
 for(let y=0;y<5;y++)for(let u=(pad?0:-1);u<=(pad?4:5);u++){
  const col=42+(u+1)*32, row=38+y*30, hot=Math.abs(u-xx)<=1&&y>=1&&y<=3,v=pix[y][u]??0;
  draw+=`<rect x="${col}" y="${row}" width="29" height="27" rx="3" class="tile ${hot?'hot':''}" fill="var(--accent)" fill-opacity="${.025+v*.045}"/>`+txt(col+14,row+18,v,'', 'middle');
 }
 kernel.forEach((k,i)=>{const dy=Math.floor(i/3),dx=i%3;sum+=(pix[dy+1][xx+dx-1]??0)*k;draw+=rect(303+dx*34,42+dy*34,29,29,'pill')+txt(317+dx*34,61+dy*34,kind?'1/9':k,'small','middle');});
 draw+=txt(477,115,n(sum),'','middle');
 return [svg(draw,t('图像、窗口、核和计算结果','Image, window, kernel and result')), t(`窗口中心在第 ${xx+1} 列。输出 ${n(sum)}，整张输出图的宽度为 ${pad?3:5} 格。`,`Centred on input column ${xx+1}. Value ${n(sum)}. Full output width is ${pad?3:5} cells.`)];
 });
add('attention',t('注意力','Attention'),t('一句话里，谁在看谁？','Which word looks at which?'),t('这里用三个人工分数做演示。拖动第一个词的分数，看看它怎样改变三个词的注意力权重。','Start with three hand-picked scores. Adjust the first one and see how all three attention weights change.'),
 [range('score',t('「桌子」的原始分数','Score for “table”'),-4,7,.1,2),range('temp',t('温度','Temperature'),.3,3,.1,1)],
 'weights = softmax(scores / T) · output = Σ (weight × value)',
 t('权重总和为 1。真实 Transformer 的分数来自 QKᵀ / √dₖ，而不是手填。温度是演示用的额外缩放，越低越偏向得分最高的项。','Weights sum to 1. In a real Transformer, scores come from QKᵀ / √dₖ, not hand-entered numbers. Temperature is an extra demonstration control: lowering it concentrates the weights.'),
 'Transformers & Intro to LLMs',
 ({score,temp})=>{
 const a=[score,1,.1].map(v=>v/temp), mx=Math.max(...a), e=a.map(v=>Math.exp(v-mx)), z=e.reduce((x,y)=>x+y), w=e.map(x=>x/z);
 const items=t(['桌子','信件','灯'],['table','letter','lamp']);let out=txt(25,24,t('查询词：它','Query: it'));
 w.forEach((x,i)=>{const y=67+i*48;out+=txt(27,y+16,items[i])+rect(114,y,334,24)+rect(114,y,334*x,24,'bar')+txt(470,y+16,n(100*x,1)+'%');});
 const result=w[0]*.2+w[1]*1+w[2]*.5;
 return [svg(out,t('三项注意力权重','Three attention weights')),t(`加权输出为 ${n(result,3)}。提高一个词的分数，其他词的份额也会一起变。`,`Weighted output: ${n(result,3)}. Raising one score changes the shares of the other words too.`)];
 });
add('descent',t('梯度下降','Gradient descent'),t('每一步该走多远？','How far should each step go?'),t('用同一个起点试两种步长。步长太小走得慢，过大时看它怎么跨过谷底。','Try two step sizes from the same starting point. A small step is slow, while a large step can overshoot.'),
 [range('rate',t('学习率 η','Learning rate η'),.02,1.2,.02,.25),range('steps',t('迭代次数','Iterations'),0,14,1,5)],
 'L(x) = x² · gradient = 2x · xₜ₊₁ = xₜ − η·2xₜ',
 t('这个例子中，每一步都把 x 乘以 1−2η。0 < η < 1 时会靠近谷底，η = 1 时来回振荡，大于 1 就会越走越远。这不是所有损失函数的通用阈值。','Each step multiplies x by 1−2η in this example. For 0 < η < 1 it converges, at η = 1 it oscillates, and above 1 it diverges. These thresholds are specific to this loss.'),
 'DL Optimization and hyperparameter tuning',
 ({rate,steps})=>{
 const xs=[-3.6];for(let i=0;i<steps;i++)xs.push(xs.at(-1)*(1-2*rate));const X=x=>280+x*44,Y=x=>191-x*x*6;
 const domain=Array.from({length:81},(_,i)=>i*.1-4);
 const points=xs.filter(x=>Math.abs(x)<=4.3).map(x=>[X(x),Y(x)]);
 let a=line(45,191,518,191)+line(280,26,280,210)+poly(domain.map(x=>[X(x),Y(x)]))+poly(points,'trace')+points.map(([x,y],i)=>dot(x,y,i===points.length-1?6:3.6,'signal')).join('')+txt(287,205,'0','small')+txt(490,208,'x','small');
 return [svg(a,t('二次损失曲线和迭代轨迹','Quadratic loss and optimization steps')),t(`第 ${steps} 步 x = ${n(xs.at(-1),3)}。${Math.abs(xs.at(-1))>4.3?'已跳出画面。':''}`,`At step ${steps}, x = ${n(xs.at(-1),3)}.${Math.abs(xs.at(-1))>4.3?' The iterate is off the chart.':''}`)];
 });
add('latent',t('AE 与 VAE','AE and VAE'),t('压缩成一个点，还是一朵云？','Encode a point or a cloud?'),t('普通自编码器演示一个固定的编码。切到 VAE，并调宽分布，看同一个输入如何对应一片可能位置。','A plain autoencoder gives this input a fixed code. Switch to VAE and widen the distribution to see a range of possible codes for the same input.'),
 [select('model',t('编码方式','Encoder'),['AE','VAE']),range('mu',t('中心 μ','Centre μ'),-2,2,.1,0),range('sig',t('标准差 σ','Spread σ'),.2,1.6,.1,.7),range('eps',t('噪声样本 ε','Noise sample ε'),-2,2,.1,.8)],
 'AE: z = encoder(x) · VAE: z = μ + σ·ε, ε ~ N(0,1)',
 t('VAE 不只重建输入，还用 KL 项约束编码分布。这里的滑块相当于指定一条噪声样本，图不运行训练。GAN 则通常让生成器和判别器对抗训练，不是给这个分布再加一个滑块。','A VAE also regularizes the encoded distribution with a KL term. The slider picks a noise sample, and this lab does not train a network. A GAN instead commonly trains a generator against a discriminator.'),
 'Deep Learning: Autoencoders, Variational Autoencoders and GANs',
 ({model,mu,sig,eps})=>{
 const x=v=>280+v*46,z=model?mu+sig*eps:mu;let a=line(35,185,524,185)+[-5,-4,-3,-2,-1,0,1,2,3,4,5].map(k=>line(x(k),185,x(k),190)+txt(x(k),207,k,'small','middle')).join('');
 if(model)a+=poly(Array.from({length:121},(_,i)=>{const k=(i-60)/12;return[x(k),185-Math.min(138,65/sig*Math.exp(-.5*((k-mu)/sig)**2))];}));
 a+=line(x(mu),56,x(mu),185,'ghost')+dot(x(z),185,7,'signal')+txt(26,28,model?t('潜在空间采样','Sampling a latent code'):t('确定的潜在编码','A fixed latent code'));
 return [svg(a,t('固定编码或高斯分布样本','Fixed code or sample from a Gaussian')),t(`编码 z = ${n(z)}。${model?'试试把噪声 ε 变成 0，采样点会回到中心 μ。':'AE 模式下，调 σ 和 ε 不会移动编码。'}`,`Code z = ${n(z)}. ${model?'Set ε to zero and the sample returns to μ.':'In AE mode, σ and ε do not move the code.'}`)];
 });
add('series',t('时间序列','Time series'),t('原始数据在涨，变化量也在涨吗？','A rising series does not mean rising changes'),t('切到差分，只看每一步比上一步多了多少。再试试滑动平均，看看短期波动怎么被抹平。','Switch to differences to see only how much each point changed. Then smooth it with a moving average.'),
 [select('diff',t('数据视角','View'),[t('原始序列','Original'),t('一阶差分','First differences')]),range('window',t('平均窗口','Averaging window'),1,9,1,4),range('trend',t('原始趋势','Original trend'),0,3,.1,1)],
 'Δyₜ = yₜ − yₜ₋₁ · MAₖ(t) = (yₜ + … + yₜ₋ₖ₊₁) / k',
 t('平均只用当前点和过去点。窗口越大越平滑，也越难马上反映变化。对这组模拟数据，差分去掉线性上升形状，但不会自动保证平稳。','The average uses the current and past values only. A wider window smooths more but reacts more slowly. Differencing removes the rising shape in this construction, not a general proof of stationarity.'),
 'Deep Learning for Time Series',
 ({diff,window,trend})=>{
 const a=Array.from({length:34},(_,i)=>18+i*trend+Math.sin(i*.67)*4+Math.cos(i*1.8)*1.8);
 const b=diff?a.slice(1).map((v,i)=>v-a[i]):a;
 const lo=Math.min(...b)-1,hi=Math.max(...b)+1, X=i=>31+i*488/(b.length-1),Y=v=>186-(v-lo)/(hi-lo)*146;
 const smooth=b.slice(window-1).map((_,j)=>{const i=j+window-1;return[X(i),Y(b.slice(j,i+1).reduce((p,q)=>p+q)/window)];});
 let d=line(31,186,530,186)+poly(b.map((v,i)=>[X(i),Y(v)]),'ghost')+poly(smooth)+txt(35,22,t('实线：滑动平均','Solid: moving average'))+txt(520,204,t('时间','time'),'small','end');
 return [svg(d,t('原始或差分序列以及其滑动平均','Original or differenced series with a moving average')),t(`窗口取 ${window} 个点，最后一个平均值为 ${n(b.slice(-window).reduce((p,q)=>p+q)/window)}。`,`Window: ${window} points. Latest average: ${n(b.slice(-window).reduce((p,q)=>p+q)/window)}.`)];
 });
add('stereo',t('双目测距','Stereo depth'),t('两台相机，怎样看出远近？','How do two cameras recover depth?'),t('闭上一只眼，再换另一只，近处的手指看起来会跳得更远。这里把这个偏移量算出来。','Close one eye, then switch. A nearby finger seems to jump farther. Here you can measure that shift.'),
 [range('base',t('相机间距 B（米）','Baseline B (m)'),.1,1.3,.05,.5),range('depth',t('物体距离 Z（米）','Object depth Z (m)'),1.5,12,.1,4)],
 'disparity d = f·B / Z · Z = f·B / d',
 t('两台相机已校正，焦距 f 固定为 600 像素。视差是在两个像平面上同一物点的水平坐标差。实际重建还要处理找不到匹配、遮挡和误差。','The cameras are rectified and focal length f is fixed at 600 pixels. Disparity is the difference between the horizontal image coordinates of the same point. Real reconstruction must also handle matching errors and occlusion.'),
 'INF573 · Stereo, Dense Matching and MultiView Stereo',
 ({base,depth})=>{
 const b=base*70,L=280-b/2,R=280+b/2,Y=160-depth*10,D=600*base/depth,s=clamp(D/2,0,92);
 let a=line(L,177,280,Y,'ghost')+line(R,177,280,Y,'ghost')+dot(L,177,6)+dot(R,177,6)+dot(280,Y,6,'signal')+txt(279,Y-14,t('同一个物点','Same scene point'),'','middle')+txt(L-10,200,'L','small','end')+txt(R+10,200,'R','small')+line(46,112,151,112)+line(409,112,514,112)+dot(99+s*.45,112,5,'signal')+dot(461-s*.45,112,5,'signal')+txt(98,91,t('左图','Left image'),'','middle')+txt(461,91,t('右图','Right image'),'','middle');
 return [svg(a,t('双目俯视示意和左右图的位置','Top-down stereo geometry and image points')),t(`视差为 ${n(D,1)} 像素。固定相机间距，物体越远，左右图上的位置越接近。`,`Disparity: ${n(D,1)} px. Keep the baseline fixed and a more distant point shifts less between images.`)];
 });
add('cut',t('图割分割','Graph cut'),t('像素像一组拉着手的人','Think of pixels holding hands'),t('每个像素想按自己的亮度分组，但相邻像素也倾向于待在同一组。加大这股拉力，看看小孤岛何时消失。','Each pixel prefers a label based on brightness, while neighbours prefer to stay together. Turn up that pull and watch small islands disappear.'),
 [range('lambda',t('邻居拉力 λ','Neighbour cost λ'),0,2.5,.05,.4),range('noise',t('亮点干扰','Bright speck'),0,1,.05,.85)],
 'E(label) = Σ |brightness − label| + λ·Σ [neighbours have different labels]',
 t('这是六个像素排成一行的二分类。程序枚举全部 64 种标注，选代价最小的一种。真正的二值图割可把这类问题转成最小割求解，而不是枚举。','Six pixels in a row, two labels each. This demo checks all 64 assignments. A real binary graph cut can solve a problem of this form as a minimum cut rather than enumerating labels.'),
 'INF573 · Graph Cut',
 ({lambda,noise})=>{
 const vals=[.15,noise,.24,.85,.78,.9];let best=Infinity,pick=[],cuts=0;
 for(let m=0;m<64;m++){const b=vals.map((_,i)=>(m>>i)&1);const edges=b.slice(1).reduce((s,v,i)=>s+(v!==b[i]),0);const cost=b.reduce((s,v,i)=>s+Math.abs(v-vals[i]),0)+lambda*edges;if(cost<best){best=cost;pick=b;cuts=edges;}}
 let a=txt(24,25,t('原来的亮度','Pixel brightness'))+txt(24,118,t('分组结果','Labels'));
 vals.forEach((v,i)=>{const x=45+i*82;a+=`<rect x="${x}" y="42" width="58" height="40" rx="3" class="tile" fill="var(--accent)" fill-opacity="${.1+v*.7}"/>`+txt(x+29,68,n(v,1),'','middle')+rect(x,134,58,40,pick[i]?'bar2':'pill')+txt(x+29,159,pick[i]?'1':'0','','middle');if(i&&pick[i]!==pick[i-1])a+=line(x-11,130,x-11,180,'trace');});
 return [svg(a,t('像素亮度、二值标注与切口','Pixel brightness, binary labels and cuts')),t(`代价最小的是 ${n(best)}，切开了 ${cuts} 条相邻连接。`,`Minimum cost: ${n(best)}, cutting ${cuts} neighbour links.`)];
 });
add('subdivision',t('曲线细分','Subdivision'),t('不手画曲线，也能磨圆拐角','Round corners without drawing a curve'),t('从一圈折线出发。每一轮都在边上取两点，再把新点连起来。看看轮数增加后形状怎么变。','Start with a closed polygon. Each pass places two points along every edge, then connects them. Watch the corners round off.'),
 [range('passes',t('细分轮数','Passes'),0,6,1,2)],
 'Q = ¾Pᵢ + ¼Pᵢ₊₁ · R = ¼Pᵢ + ¾Pᵢ₊₁',
 t('这是闭合折线的 Chaikin 切角法，每一轮点数翻倍。它是理解细分曲面的二维入口，不等同于三维网格的 Catmull–Clark 算法。','This is Chaikin corner cutting on a closed polygon. Each pass doubles the vertex count. It introduces subdivision in 2D, not the Catmull–Clark rules for 3D meshes.'),
 'INF574 · Subdivision Surfaces',
 ({passes})=>{
 const initial=[[75,145],[116,50],[229,31],[289,94],[386,43],[485,100],[459,179],[322,199],[183,175]];
 let p=initial;
 for(let i=0;i<passes;i++){p=p.flatMap((v,j)=>{const q=p[(j+1)%p.length];return [.25,.75].map(f=>[v[0]*(1-f)+q[0]*f,v[1]*(1-f)+q[1]*f]);});}
 const a=poly(initial,'ghost',true)+poly(p,'curve',true)+p.map(([x,y])=>dot(x,y,passes<=3?2.6:1.1)).join('');
 return [svg(a,t('原折线虚线和每轮细分后的曲线','Original control polygon and subdivided curve')),t(`第 ${passes} 轮，共 ${p.length} 个点。虚线保留最初的折线作对照。`,`Pass ${passes} has ${p.length} vertices. The dashed line is the original polygon.`)];
 });
add('reconstruct',t('隐式曲面','Implicit surfaces'),t('先不画轮廓，只问这里是里面还是外面','Ask inside or outside before drawing an outline'),t('灰底网格里都可以问一个数值。拖动阈值，查看哪些地方从外面变成里面，轮廓就出现在交界处。','Every location in the grid has a field value. Change the threshold and watch the boundary move where inside meets outside.'),
 [range('level',t('等值阈值 τ','Isovalue τ'),.3,1.12,.01,.58),range('sep',t('两个中心的间距','Separation of the centres'),45,168,1,105)],
 'F(x,y) = Σ exp(−distance² / s²) · inside if F ≥ τ · boundary if F = τ',
 t('这里叠加两个高斯场，并用网格边插值画等值线，是二维的隐式表示示意。真实的点云重建要先估计合适的场，也可能用 Poisson 方程求解。','This is a 2D demonstration using two Gaussian fields and grid-edge interpolation to trace an isocontour. Real point-cloud reconstruction must estimate a suitable field and may use a Poisson solve.'),
 'INF574 · Reconstruction & Geometry Processing',
 ({level,sep})=>{
 const centers=[[280-sep/2,112],[280+sep/2,112]],r=60, f=(x,y)=>centers.reduce((s,[u,v])=>s+Math.exp(-((x-u)**2+(y-v)**2)/(r*r)),0);
 let a='';
 for(let y=10;y<219;y+=9)for(let x=58;x<501;x+=9){
  const p=[[x,y],[x+9,y],[x+9,y+9],[x,y+9]],d=p.map(([u,v])=>f(u,v)-level);
  if(f(x+4.5,y+4.5)>=level)a+=`<rect x="${x}" y="${y}" width="9" height="9" fill="var(--lime)" opacity=".21"/>`;
  const hit=[];
  d.forEach((v,i)=>{const j=(i+1)%4;if((v>=0)===(d[j]>=0))return;const k=v/(v-d[j]);hit.push([p[i][0]+k*(p[j][0]-p[i][0]),p[i][1]+k*(p[j][1]-p[i][1])]);});
  if(hit.length===2)a+=line(...hit[0],...hit[1],'trace');
  if(hit.length===4){const order=(d[0]>=0)===(f(x+4.5,y+4.5)>=level)?[0,1,2,3]:[3,0,1,2];a+=line(...hit[order[0]],...hit[order[1]],'trace')+line(...hit[order[2]],...hit[order[3]],'trace');}
 }
 a+=centers.map(([x,y])=>dot(x,y,4)).join('');
 return [svg(a,t('隐式场采样和等值轮廓','Sampled implicit field and contour')),t(`阈值 ${n(level)}。把两点拉远或把阈值升高，轮廓可能从一块分成两块。`,`Isovalue ${n(level)}. Move the centres apart or raise the threshold to see whether the contour splits.`)];
 });

const archive = experiments.splice(0);
const lessonNotes = registerCalculus({add,t,range,select,svg,txt,line,dot,rect,poly,n,clamp});
const basics = [...experiments];
experiments.push(...archive);
const spatialLab=registerSpatial({add,t,range,select,svg,txt,line,dot,rect,poly,n,clamp,labs:experiments,lessonNotes});
const category={
 derivative:'math',partial:'math',gradient:'math',chain:'math',backprop:'math',integral:'math',
 stereo:'cv',cut:'cv',subdivision:'geometry',reconstruct:'geometry',
 convolution:'ml',attention:'ml',descent:'ml',latent:'ml',series:'ml'
};
for(const x of experiments) x.group=x.group||category[x.id];
const trackInfo=[
 ['math',t('微积分基础','Calculus'),t('从斜率到反向传播','Slopes to backpropagation'),'partial'],
 ['cv','Computer Vision',t('极线、双目、SfM、分割','Epipolar lines, stereo, SfM, segmentation'),'stereo'],
 ['ml',t('机器学习与深度学习','Machine learning'),t('模型训练、视觉、生成、序列','Training, vision, generation, sequences'),'attention'],
 ['geometry',t('几何与 3D','Geometry & 3D'),t('点云、曲面、细分','Point clouds, surfaces, subdivision'),'point-surface']
];
const preferred = experiments.find(x=>x.id==='partial');
let current=preferred, values={};
const motionPlan=lessonMotion(t),reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
let animFrame=0,stageIndex=-1,stageProgress=0, auto=false, effect=null;
function lessonLink(x){return x?'#'+x.id:'';}
function renderLesson(){
 const note=lessonNotes[current.id], walk=$('walkthrough'), nav=$('lesson-next');
 walk.hidden=!note;
 if(note){
   walk.innerHTML='<h3>'+t('跟着算一遍','Work through an example')+'</h3><ol class="steps">'+note.steps.map(([head,body,code],i)=>'<li><span>'+String(i+1).padStart(2,'0')+'</span><div><h4>'+esc(head)+'</h4><p>'+esc(body)+'</p><code>'+esc(code)+'</code></div></li>').join('')+'</ol><details class="mini-check"><summary>'+esc(note.quiz[0])+'</summary><p>'+esc(note.quiz[1])+'</p></details>';
 }else{walk.innerHTML='';}
 const group=experiments.filter(e=>e.group===current.group), i=group.indexOf(current), prev=group[i-1],next=group[i+1];
 nav.innerHTML=(prev?'<a href="'+lessonLink(prev)+'">← '+esc(prev.short)+'</a>':'')+(next?'<a href="'+lessonLink(next)+'">'+esc(next.short)+' →</a>':'');
}

function draw(){
 const [graphic,readout]=current.render(effect?{...values,__scene:effect}:values);
 $('canvas').innerHTML=graphic;$('readout').textContent=readout;
 const spatial=current.spatial&&!values.flat;
 $('canvas').dataset.spatial=spatial?'yes':'no';
 $('drag-hint').hidden=!spatial;
 window.lessonDynamics?.frame(stageIndex,stageProgress);
}
function stop(clear=false){
 cancelAnimationFrame(animFrame);animFrame=0;auto=false;
 $('animate').textContent=stageIndex>=0&&stageProgress<1&&!clear?t('继续演示','Resume demo'):t('播放演示','Play demo');
 if(clear){effect=null;stageIndex=-1;stageProgress=0;}
}
function paintPlayer(){
 const plan=motionPlan[current.id];
 $('concept-prev').disabled=stageIndex<=0;
 $('concept-next').disabled=stageIndex===plan.length-1;
 for(const [i,button] of [...$('concept-steps').children].entries())button.setAttribute('aria-current',String(i===stageIndex));
 $('concept-caption').textContent=stageIndex<0?t('按播放看完整过程，也可以逐步点选。下方仍能手动调参数。','Play the full explanation or choose a step. The manual controls remain below.'):plan[stageIndex].caption;
}
function stageValues(index,u){
 const frames=motionPlan[current.id],before={},after={};
 for(let i=0;i<index;i++)Object.assign(before,frames[i].values);
 Object.assign(after,before,frames[index].values);
 for(const [id,end] of Object.entries(after)){
  const c=current.controls.find(x=>x.id===id);if(!c)continue;
  const start=before[id]??end;
  let target=c.options?end:start+(end-start)*u;
  if(!c.options)target=Number(Math.max(c.min,Math.min(c.max,c.min+Math.round((target-c.min)/c.step)*c.step)).toFixed(4));
  values[id]=target;
  const out=$('out-'+id),field=$('control-'+id);if(out)out.textContent=target;if(field)field.value=target;
 }
 effect=frames[index].scene?.(u)??null;
}
function seek(index,play=false,resume=false){
 const plan=motionPlan[current.id];
 if(index<0||index>=plan.length)return;
 const prior=resume?stageProgress:0;
 stop();stageIndex=index;auto=play;
 const immediate=reduceMotion.matches||!play;
 stageProgress=immediate?1:prior;stageValues(index,immediate?1:Math.min(prior*2750/1250,1));paintPlayer();draw();
 if(immediate){
  stop();return;
 }
 $('animate').textContent=t('暂停演示','Pause demo');
 let start,last=-Infinity;
 function tick(now){
  if(!auto)return;
  if(start===undefined)start=now-prior*2750;
  const elapsed=now-start,u=Math.min(elapsed/1250,1);
  stageProgress=Math.min(elapsed/2750,1);
  if(now-last>58||stageProgress===1){stageValues(index,u);draw();last=now;}
  if(stageProgress===1){
   if(index+1<plan.length)seek(index+1,true);else stop();
  }else animFrame=requestAnimationFrame(tick);
 }
 animFrame=requestAnimationFrame(tick);
}
$('animate').addEventListener('click',()=>{
 if(auto){stop();return;}
 seek(stageIndex>=0&&stageProgress<1?stageIndex:0,true,stageIndex>=0&&stageProgress<1);
});
$('concept-prev').addEventListener('click',()=>seek(stageIndex-1));
$('concept-next').addEventListener('click',()=>seek(stageIndex+1));
$('concept-steps').addEventListener('click',e=>{const b=e.target.closest('button[data-index]');if(b)seek(Number(b.dataset.index));});
function step(id,value){
 values[id]=Number(value);const out=document.getElementById('out-'+id);
 if(out)out.textContent=value;
 const field=document.getElementById('control-'+id);
 if(field&&field.value!==String(value))field.value=value;
 draw();
}
function selectLab(moveFocus=false){
 const id=location.hash.slice(1);current=experiments.find(x=>x.id===id)||preferred;
 stop(true);
 document.querySelectorAll('.chapter,.track-link').forEach(x=>x.setAttribute('aria-current',String(x.dataset.lab===current.id||x.dataset.track===current.group)));
 const group=experiments.filter(e=>e.group===current.group);
 for(const el of document.querySelectorAll('.chapter-group')) if(el.dataset.group===current.group) el.open=true;
 $('chapter-number').textContent=String(group.indexOf(current)+1).padStart(2,'0')+' / '+trackInfo.find(x=>x[0]===current.group)[1];
 $('chapter-title').textContent=current.title;$('chapter-lead').textContent=current.id==='partial'?t('先固定一个变量，再沿另一个方向切开曲面。点播放，看同一个点的两条切线怎样给出不同斜率。','Hold one variable fixed and slice along the other. Play the demo to compare two slopes at the same point.'):current.lead;
 const formulas=current.formula.split(/[·\n]/).map(s=>s.trim()).filter(Boolean);
 $('watermark-left').textContent=formulas[0]?.slice(0,62)||'∂f';
 $('watermark-right').textContent=formulas[1]?.slice(0,62)||'∇f';
 $('concept-steps').innerHTML=motionPlan[current.id].map((k,i)=>`<button type="button" data-index="${i}" aria-current="false"><span>${String(i+1).padStart(2,'0')}</span>${esc(k.title)}</button>`).join('');
 paintPlayer();
 $('formula-body').innerHTML='<code>'+esc(current.formula)+'</code><p>'+esc(current.explain)+'</p>';
 $('source').textContent=t('课程参考 · ','Course reference · ')+current.source;
 values=Object.fromEntries(current.controls.map(c=>[c.id,c.value]));
 $('controls').innerHTML=current.controls.map(c=>c.options?
  `<label for="control-${c.id}">${esc(c.title)}<select id="control-${c.id}">${c.options.map((name,i)=>`<option value="${i}"${i===c.value?' selected':''}>${esc(name)}</option>`).join('')}</select></label>`:
  `<label for="control-${c.id}">${esc(c.title)} <output id="out-${c.id}">${c.value}</output><input type="range" id="control-${c.id}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}"></label>`
 ).join('');
 current.controls.forEach(c=>document.getElementById('control-'+c.id).addEventListener('input',e=>{stop(true);paintPlayer();step(c.id,e.target.value);}));
 draw();renderLesson();
 window.lessonDynamics?.chapter({
   id:current.id,note:lessonNotes[current.id],plan:motionPlan[current.id],controls:current.controls,
   play:()=>seek(0,true),pause:()=>{if(auto)stop();},seek:i=>seek(i)
 });
 if(moveFocus){$('chapter-title').tabIndex=-1;$('chapter-title').focus();}
}
document.title=t('当代 AI 知识整理 · 把微积分画出来','AI Math Lab · Calculus, drawn out');
$('title').textContent=t('看得见的数学与 AI','Math & AI, Made Visible');
$('intro').textContent=t('看推导一步步展开，再调参数，试试结果怎么变。','Watch an example unfold, then turn the surface or adjust a parameter to see what changes.');
$('concept-eyebrow').textContent=t('知识点动画','CONCEPT DEMO');
$('animate').textContent=t('播放演示','Play demo');
$('concept-player').setAttribute('aria-label',t('知识点演示','Concept demonstration'));
$('concept-prev').setAttribute('aria-label',t('上一步','Previous step'));
$('concept-next').setAttribute('aria-label',t('下一步','Next step'));
if(reduceMotion.matches)$('animate').hidden=true;
reduceMotion.addEventListener('change',()=>{if(reduceMotion.matches)stop();$('animate').hidden=reduceMotion.matches;});
$('start-partial').textContent=t('进入偏导实验 ↘','Enter partial derivatives ↘');
$('start-basic').textContent=t('从导数开始 ↓','Start from derivatives ↓');
$('back').textContent=t('← 返回作品集','← Back to portfolio');
$('language').textContent=t('English','中文');$('language').lang=t('en','zh-CN');
function languageLink(){$('language').href=t('?lang=en','?lang=zh')+location.hash;}
$('formula-label').textContent=t('展开公式与符号解释','Expand formula and notation');
$('foot').textContent=t('胡哲瀚 · 自学笔记与原创互动示意。应用实验按课程主题整理，不上传原课件。','Zhehan Hu · Study notes and original interactive figures. Application labs follow course topics, without hosting lecture slides.');
$('chapters').setAttribute('aria-label',t('学习目录','Learning path'));

$('drag-hint').textContent=t('拖动转视角。也可以用下方的旋转、俯视滑块。','Drag to orbit, or use the turn and tilt sliders below.');
const items=group=>group.map((x,i)=>`<a class="chapter" href="#${x.id}" data-lab="${x.id}"><span>${String(i+1).padStart(2,'0')}</span>${esc(x.short)}${x.spatial?'<em>3D</em>':''}</a>`).join('');
$('chapters').innerHTML=trackInfo.map(([key,name])=>`<details class="chapter-group" data-group="${key}"><summary>${esc(name)}</summary>${items(experiments.filter(e=>e.group===key))}</details>`).join('');
$('tracks').innerHTML=trackInfo.map(([key,name,caption,lab],i)=>`<a class="track-link" href="#${lab}" data-track="${key}"><span>0${i+1}</span><strong>${esc(name)}</strong><small>${esc(caption)}</small></a>`).join('');
const sources=[
 ['Transformers & Intro to LLMs',['attention','qkv']],
 ['DL Optimization and Hyperparameter Tuning',['gradient','optimizer']],
 ['Autoencoders, Variational Autoencoders and GANs',['latent','gan']],
 ['Deep Learning for Images',['convolution','vision-models','noise']],
 ['Deep Learning for Time Series',['series','forecast']],
 ['INF573 · Stereo, Dense Matching and MultiView Stereo',['stereo','epipolar','dense-match']],
 ['INF573 · Structure from Motion',['sfm']],
 ['INF573 · Graph Cut',['cut']],
 ['INF574 · Surface Reconstruction',['point-surface','reconstruct']],
 ['INF574 · Geometry Processing',['smoothing']],
 ['INF574 · Subdivision Surfaces',['subdivision','mesh']]
];
$('atlas').innerHTML=`<div><p class="stamp">COURSE ATLAS / 11</p><h2 id="atlas-title">${t('我的课程索引','Course atlas')}</h2><p>${t('把原课件的主题归到能动手的实验。这里只做代表性的拆解，不上传讲义，也不是完整课程复刻。','Find a hands-on entry point for each course topic. These are selected demonstrations, not hosted slides or complete course reproductions.')}</p></div><ul>${sources.map(([title,ids])=>`<li><span>${esc(title)}</span><div>${ids.map(id=>{const x=experiments.find(e=>e.id===id);return `<a href="#${id}">${esc(x.short)}</a>`;}).join('')}</div></li>`).join('')}</ul>`;
function go(e){const a=e.target.closest('a[href^="#"]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;e.preventDefault();if(location.hash!==a.hash)history.pushState(null,'',a.hash);languageLink();selectLab(true);}
for(const selector of ['.chapters','.intro-links','.lesson-next','#tracks','#atlas'])document.querySelector(selector).addEventListener('click',go);
window.addEventListener('hashchange',()=>{languageLink();selectLab();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
const viewport=$('canvas');let orbit=null,pending=0;
viewport.addEventListener('pointerdown',e=>{
 if(viewport.dataset.spatial!=='yes'||e.button!==0)return;
 stop(true);paintPlayer();orbit={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:values.yaw,pitch:values.pitch};viewport.setPointerCapture(e.pointerId);viewport.classList.add('dragging');
});
viewport.addEventListener('pointermove',e=>{
 if(!orbit||orbit.id!==e.pointerId)return;
 const yaw=((Math.round(orbit.yaw+(e.clientX-orbit.x)*.55)+180+720)%360)-180;
 values.yaw=clamp(yaw,-170,170);values.pitch=clamp(Math.round(orbit.pitch+(e.clientY-orbit.y)*.45),10,72);
 for(const id of ['yaw','pitch']){const field=$('control-'+id),out=$('out-'+id);if(field)field.value=values[id];if(out)out.textContent=values[id];}
 if(!pending)pending=requestAnimationFrame(()=>{pending=0;draw();});
});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])viewport.addEventListener(ev,()=>{orbit=null;viewport.classList.remove('dragging');});
languageLink();selectLab();
