'use strict';
function registerCalculus({add,t,range,select,svg,txt,line,dot,rect,poly,n,clamp}){
 const ref=t('微积分基础 · 机器学习学习笔记','Calculus foundations · ML study notes'), notes={};
 function lesson(id,short,title,lead,controls,formula,meaning,steps,quiz,render){
   add(id,short,title,lead,controls,formula,meaning,ref,render);
   notes[id]={steps,quiz}; 
 }
 const graph=(a,s)=>svg(a,s,560,244);
 const f=(x,y)=>x*x+x*y+y*y;
 const X=x=>148+x*40,Y=y=>127-y*34;
 const grid=()=>line(31,Y(0),257,Y(0))+line(X(0),29,X(0),220)+txt(254,Y(0)-7,'x','small')+txt(X(0)+7,32,'y','small');
 const contours=()=>[.55,1,1.5,2,2.5,3.1].map(r=>poly(Array.from({length:61},(_,i)=>{
 const a=i*Math.PI/30,u=r*Math.cos(a)/Math.sqrt(1.5),v=r*Math.sin(a)/Math.sqrt(.5);
 return[X((u+v)/Math.SQRT2),Y((u-v)/Math.SQRT2)];
 }),'contour',true)).join('');
 const step=(zh,en,bodyZh,bodyEn,code)=>[t(zh,en),t(bodyZh,bodyEn),code];
 lesson('derivative',t('极限与导数','Limits and derivatives'),t('把两点慢慢拉近','Bring the two points together'),
 t('想知道某一刻变得多快，先量旁边一小段的平均变化。把这一段缩短，你就能看见割线怎样接近切线。','To measure change at one moment, start with the average change over a short interval. Shrink that interval and watch the secant approach the tangent.'),
 [range('x',t('起点 x','Starting point x'),-1.4,1.4,.1,1),range('h',t('间隔 h','Gap h'),.01,1.5,.01,.7)],
 'f(x) = x² · [f(x+h) − f(x)] / h = 2x+h · f′(x) = lim(h→0) (2x+h) = 2x',
 t('h 趋近 0 不是直接设 h=0。差商里的 h 不能等于 0，要先化简，再看它会靠近哪个数。','Taking the limit is not setting h to zero in the quotient. Simplify for nonzero h, then see what the result approaches.'),
 [step('先量平均斜率','Measure average slope','取 x=1、h=0.5。横向走 0.5，函数高度从 1 变成 2.25，平均每走 1 单位上升 2.5。','At x=1 and h=0.5, the height goes from 1 to 2.25. It rises by 2.5 units per unit of horizontal movement.','(2.25 − 1) / 0.5 = 2.5'),
 step('让第二个点靠近','Bring the second point closer','h 取 0.1 时斜率是 2.1，取 0.01 时是 2.01。它们都在靠近 2。','With h=0.1 the slope is 2.1. With h=0.01 it is 2.01. Both approach 2.','f′(1) = 2'),
 step('读正负，不只读大小','Read the sign as well as the size','斜率为负，表示向右挪一点时高度会下降。试试把 x 拖到 −1，切线会翻到另一个方向。','A negative slope means moving a little to the right lowers the height. Try x=−1 and watch the tangent tilt the other way.','f′(−1) = −2')],
 [t('在 x=0 时，曲线值和斜率分别是多少？','At x=0, what are the height and slope?'),t('都等于 0。不过高度和斜率是两件事。在 x=1 时，函数值是 1，导数是 2。','Both are 0, but height and slope are different things. At x=1 the height is 1 and the derivative is 2.')],
 ({x,h})=>{
 const px=u=>280+u*69,py=v=>204-v*20;
 const a=x*x,b=(x+h)**2,m=2*x+h,u0=x-.78,u1=x+h+.25;
 let g=line(47,204,526,204)+line(px(0),23,px(0),219)+poly(Array.from({length:73},(_,i)=>{const u=(i-36)/12;return[px(u),py(u*u)];}));
 g+=line(px(u0),py(a+(u0-x)*m),px(u1),py(a+(u1-x)*m),'trace')+line(px(x-.75),py(a-1.5*x),px(x+.75),py(a+1.5*x),'ghost');
 g+=line(px(x),py(a),px(x+h),py(a),'cut-axis')+line(px(x+h),py(a),px(x+h),py(b),'cut-axis')+dot(px(x),py(a),6,'accent')+dot(px(x+h),py(b),5,'signal')+txt(39,25,t('绿色：函数　朱色：割线　虚线：切线','Green: function · Red: secant · Dotted: tangent'));
 return [graph(g,t('割线随着间隔缩小逐渐靠近切线','The secant approaches the tangent as the gap shrinks')),t(`割线斜率 ${n(m,3)}，切线斜率 ${n(2*x,3)}。两者相差 ${n(h,3)}。`,`Secant slope ${n(m,3)}. Tangent slope ${n(2*x,3)}. Gap: ${n(h,3)}.`)];
 });
 lesson('partial',t('偏导：固定另一个','Partial derivatives'),t('偏导，就是一次只动一个量','A partial derivative changes one thing at a time'),
 t('想象一张有高度的地图。同一位置，往东走和往北走的坡度不一样。左边选择方向，右边就切出那一条坡。','Imagine a landscape. At the same point, walking east and walking north can have different slopes. Pick a direction and look at that slice.'),
 [range('x',t('当前位置 x','Position x'),-1.5,1.5,.1,1),range('y',t('当前位置 y','Position y'),-1.5,1.5,.1,.5),select('axis',t('这次只动谁','Which variable moves?'),[t('只动 x，固定 y','Change x, hold y'),t('只动 y，固定 x','Change y, hold x')])],
 'f(x,y) = x² + xy + y² · ∂f/∂x = 2x+y · ∂f/∂y = x+2y',
 t('∂f/∂x 读作“f 对 x 的偏导”。在这一步里 y 被当作常数，不是把 y 设成 0。只要换方向，固定的量也跟着换。','Read ∂f/∂x as the partial derivative of f with respect to x. Treat y as a constant, not as zero. Switching direction changes what you hold fixed.'),
 [step('先圈出谁不动','Mark what stays fixed','对 x 求导时，先钉住 y。把 y² 当一个不动的高度，把 xy 看成“常数 y 乘 x”。','For the x-partial, hold y fixed. Think of y² as a constant height and xy as “constant y times x”.','x² → 2x   ·   xy → y   ·   y² → 0'),
 step('化简，再代点','Simplify, then plug in','在 (1, 0.5) 处，沿 x 的坡度是 2.5，沿 y 的坡度是 2。同一个点，斜率不同，差别就在你允许谁动。','At (1, 0.5), the x slope is 2.5 and the y slope is 2. Same point, different slice.','∂ₓf(1,.5) = 2.5   ·   ∂ᵧf(1,.5) = 2'),
 step('接回之前的 Δa','Connect it to Δa','如果激活量 a 依赖很多权重，而你只把 w 拧动一点，偏导就能估算 a 会变多少。这是局部近似，不是大幅改权重时的精确等式。','If activation a depends on many weights and you nudge just w, the partial gives a local estimate of how a changes. It is not exact for large moves.','Δa ≈ (∂a/∂w) · Δw')],
 [t('对 x 求导，xy 为什么不是 0？','Why does xy not disappear when you differentiate in x?'),t('固定的是 y，不是整个 xy。比如 y=3 时，xy 就是 3x，改变 x 仍会改变它。','Only y is fixed, not the whole product. If y=3, xy is 3x and still changes with x.')],
 ({x,y,axis})=>{
 const px=u=>410+u*42,py=v=>197-v*14;
 const u=axis?y:x,fixed=axis?x:y,g=v=>f(v,fixed),m=2*u+fixed,at=g(u);
 const a=txt(35,22,t('01 / 从上往下看','01 / Contours'))+txt(304,22,t('02 / 把这一片切开','02 / The slice'))+grid()+'<defs><clipPath id="slice-panel"><rect x="21" y="32" width="249" height="188"/></clipPath></defs><g clip-path="url(#slice-panel)">'+contours()+'</g>'+line(275,36,275,220)+
 (axis?line(X(x),30,X(x),220,'cut-axis'):line(38,Y(y),258,Y(y),'cut-axis'))+
 dot(X(x),Y(y),6,'signal')+line(303,197,528,197)+poly(Array.from({length:49},(_,i)=>{const v=(i-24)/10;return[px(v),py(g(v))];}))+line(px(u-.69),py(at-.69*m),px(u+.69),py(at+.69*m),'tangent')+dot(px(u),py(at),6,'signal')+txt(513,216,axis?'y':'x','small');
 return [graph(a,t('左边是等高线切片方向，右边是截面曲线和切线','Contour cut on the left and section with its tangent on the right')),t(`固定 ${axis?'x':'y'} = ${n(fixed,1)}，这条切线的斜率为 ${n(m)}。`,`Hold ${axis?'x':'y'} at ${n(fixed,1)}. The tangent slope is ${n(m)}.`)];
 });
 lesson('gradient',t('梯度与更新','Gradient and update'),t('把两条坡度合成一个方向','Put both slopes into one direction'),
 t('朱色箭头是上坡最快的方向。训练想让损失变小，所以参数沿反方向走。步长由学习率决定。','The red arrow points uphill fastest. Training aims to lower the loss, so the parameters move the other way. The learning rate sets the step size.'),
 [range('x',t('参数 x','Parameter x'),-2,2,.1,1),range('y',t('参数 y','Parameter y'),-2,2,.1,.5),range('eta',t('学习率 η','Learning rate η'),.02,1,.01,.2)],
 '∇f = [∂f/∂x, ∂f/∂y] · w_new = w_old − η∇f(w_old)',
 t('η 是缩放量，而不是梯度里的一个分量。箭头长度是为了在图里好看做的缩放，更新点用真实的数值计算。','η scales the gradient. It is not a component of the gradient. The visual arrow is scaled for legibility, but the update point uses the actual numbers.'),
 [step('把偏导装进向量','Pack the partials into a vector','继承上一节，在 (1, 0.5) 算得 ∇f=(2.5, 2)。它是一张“每个参数往正方向挪动会发生什么”的清单。','At (1, 0.5), the previous lesson gives ∇f=(2.5, 2). It lists what happens when each parameter increases.','g = [2.5, 2]'),
 step('减号才决定往下走','The minus sign sends you downhill','η=0.2 时，两维分别退 0.5 与 0.4，新点是 (0.5, 0.1)。损失从 1.75 变成 0.31。','With η=0.2, step back by 0.5 and 0.4. The point becomes (0.5, 0.1), and the loss falls from 1.75 to 0.31.','(1, .5) − .2 × (2.5, 2) = (.5, .1)'),
 step('把符号翻译成代码','Translate the assignment into code','箭头 ← 意思是把右边算完的值写回变量。梯度必须在更新前的那一点算好，不是先改一个参数再用新坐标算另一个。','The ← arrow means overwrite the variable with the calculated result. Evaluate all gradient components at the old point before updating any coordinate.','g = gradient(loss, w)\nw = w - learning_rate * g')],
 [t('学习率大一点，损失就一定降得更快吗？','Does a bigger learning rate always lower the loss faster?'),t('不一定。用默认坐标试 η=0.9。更新点越过低谷后，损失反而涨了。','No. Try η=0.9 at the default point. The step overshoots and the loss rises.')],
 ({x,y,eta})=>{
 const P=v=>296+v*45,Q=v=>127-v*37;
 const gx=2*x+y,gy=x+2*y,nx=x-eta*gx,ny=y-eta*gy;const magnitude=Math.hypot(gx,gy), scale=Math.min(.24,1.55/(magnitude||1));
 const cs=[.7,1.2,1.7,2.4,3.3,4.5].map(r=>poly(Array.from({length:65},(_,i)=>{const a=i*Math.PI/32,u=r*Math.cos(a)/Math.sqrt(1.5),v=r*Math.sin(a)/Math.sqrt(.5);return[P((u+v)/Math.SQRT2),Q((u-v)/Math.SQRT2)];}),'contour',true)).join('');
 const p=P(x),q=Q(y),endx=P(nx),endy=Q(ny),clipx=clamp(endx,23,539),clipy=clamp(endy,25,222);
 const arrow=(a,b,cl)=>{const angle=Math.atan2(b-q,a-p);return line(p,q,a,b,cl)+poly([[a-9*Math.cos(angle-.4),b-9*Math.sin(angle-.4)],[a,b],[a-9*Math.cos(angle+.4),b-9*Math.sin(angle+.4)]],cl);};
 const a=cs+line(28,Q(0),533,Q(0))+line(P(0),25,P(0),223)+arrow(P(x+scale*gx),Q(y+scale*gy),'trace')+arrow(clipx,clipy,'curve')+dot(p,q,6,'signal')+dot(clipx,clipy,5)+txt(25,25,t('朱：梯度（上坡）　绿：本次更新','Red: uphill gradient · Green: update'));
 return [graph(a,t('等高线、上坡梯度与实际更新方向','Contours, uphill gradient and the update')),t(`∇f = (${n(gx)}, ${n(gy)})。新点 (${n(nx)}, ${n(ny)})，损失 ${n(f(x,y))} → ${n(f(nx,ny))}。`,`∇f = (${n(gx)}, ${n(gy)}). New point (${n(nx)}, ${n(ny)}), loss ${n(f(x,y))} → ${n(f(nx,ny))}.`)];
 });
 lesson('chain',t('链式法则','Chain rule'),t('一处改动，怎样经过三层传过去？','How does one change travel through three steps?'),
 t('权重 w 先改变预测，再改变误差，最后才到损失。每段只算自己的斜率，把它们乘起来。','The weight changes the prediction, then the error, then the loss. Compute each local slope and multiply along the path.'),
 [range('w','w',-2,4,.1,1),range('x',t('输入 x','Input x'),-3,4,.1,2),range('y',t('目标 y','Target y'),-4,6,.1,3)],
 'ŷ = wx · e = ŷ − y · L = ½e² · dL/dw = (dL/de)(de/dŷ)(dŷ/dw) = (wx−y)x',
 t('½ 恰好与求平方导数带出的 2 抵消。如果定义 L=e²，梯度会多一个 2。分支合流时，同一个参数经过多条路径的贡献要相加。','The ½ cancels the 2 from differentiating the square. With L=e² the gradient doubles. If a parameter contributes along multiple paths, add the contributions.'),
 [step('先正向算一遍','Run forward first','w=1、x=2、y=3。预测是 2，比目标小 1，所以误差是 −1，平方损失为 0.5。','With w=1, x=2, y=3, the prediction is 2, error is −1 and half-squared loss is 0.5.','ŷ = 2   →   e = −1   →   L = .5'),
 step('再从损失往回走','Then work backwards','L 对误差的斜率是 −1，误差对预测的斜率是 1，预测对 w 的斜率是 x=2。只要按这条链乘起来。','The slope of L in the error is −1, the slope of the error in the prediction is 1, and the slope of the prediction in w is x=2. Multiply along the path.','(−1) × 1 × 2 = −2'),
 step('换成乘积节点也一样','A product node works the same way','如果中间量 c=ab，要算 a 的那一支，先固定 b，所以 ∂c/∂a=b。把来自后面的梯度乘上 b，就是这一支传回去的梯度。','At c=ab, hold b fixed to get ∂c/∂a=b, then multiply the incoming gradient by b. For the other branch use a.','∂L/∂a = (∂L/∂c)b   ·   ∂L/∂b = (∂L/∂c)a')],
 [t('输入 x=0 时，不论误差多大，w 的梯度是多少？','When x=0, what is the weight gradient, regardless of error?'),t('0。此时改变 w 也改变不了预测 wx，所以这条路径对 w 没有贡献。','Zero. Changing w cannot affect wx when x=0, so this path contributes nothing to w.')],
 ({w,x,y,__scene})=>{
 const pred=w*x,e=pred-y,L=.5*e*e,g=e*x,items=[['w',w],['ŷ',pred],['e',e],['L',L]];
 let a=txt(20,30,t('正向 → 先算框里的值','Forward → compute node values'))+txt(20,194,t('反向 ← 把每段局部导数乘起来','Backward ← multiply the local derivatives'));
 items.forEach(([label,val],i)=>{const px=24+i*137;a+=rect(px,75,96,67,'pill')+txt(px+48,101,label,'','middle')+txt(px+48,126,n(val),'small','middle');if(i)a+=line(px-37,109,px-6,109,'curve')+txt(px-21,68,[n(x),'1',n(e)][i-1],'small','middle');});
 a+=line(513,154,34,154,'trace');
 if(__scene?.flow===1)a+=rect(18,72,237,73,'wash');
 if(__scene?.flow===2)a+=rect(290,71,241,74,'wash');
 if(__scene?.flow===3){const edge=513-479*(__scene.sweep??1);a+=line(513,154,edge,154,'tangent')+dot(edge,154,5,'signal');}
 return [graph(a,t('四个计算节点及各段局部导数','Four computation nodes and their local derivatives')),t(`dL/dw = ${n(e)} × 1 × ${n(x)} = ${n(g)}。`,`dL/dw = ${n(e)} × 1 × ${n(x)} = ${n(g)}.`)];
 });
 lesson('backprop',t('反向传播与权重','Backprop and weights'),t('一个神经元，怎样给每个权重分梯度？','How does a neuron assign a gradient to each weight?'),
 t('同一个误差信号 δ 传给两条输入边。哪条输入大，那条边的梯度就按比例放大。把某个输入关成零，看哪条边停下。','Both input edges share the same error signal δ. The larger input scales its weight gradient more. Set one input to zero and see which edge stops receiving a gradient.'),
 [range('a',t('输入 a₁','Input a₁'),-2,3,.1,2),range('b',t('输入 a₂','Input a₂'),-2,3,.1,.5),range('delta',t('上游梯度 δ','Upstream gradient δ'),-3,3,.1,-1.5)],
 'zⱼ = Σₖ Wⱼₖ aₖ + bⱼ\nδⱼ = ∂C/∂zⱼ\n∂C/∂Wⱼₖ = aₖδⱼ · ∂C/∂bⱼ = δⱼ\nFor a hidden layer: δˡ = ((Wˡ⁺¹)ᵀ δˡ⁺¹) ⊙ σ′(zˡ)',
 t('这个交互把 δ 当作已从后面传回的值。完整反传还要把下一层沿各条边的贡献加起来，再乘本层激活的导数。⊙ 是对应位置相乘，不是点积。','This interaction takes δ as already propagated from downstream. Full backprop sums contributions through outgoing edges and multiplies by the activation derivative. ⊙ is elementwise multiplication, not a dot product.'),
 [step('一个神经元不等于一个权重','A neuron is not one weight','两个输入到同一个神经元，就有两条边和两个权重。先乘后加，外加一个偏置，再过激活函数。输入向量只是把这一层收到的数排成一列。','Two inputs into one neuron mean two edges and two weights. Multiply and sum, add a bias, then apply the activation. The input vector just collects the incoming values.','z = w₁a₁ + w₂a₂ + b'),
 step('把 δ 分给权重与偏置','Distribute δ to the weights and bias','对 w₁ 求偏导，z 的局部导数就是 a₁。对偏置 b 求偏导，z 的局部导数是 1，所以偏置收到的梯度就是 δ。','The local derivative of z in w₁ is a₁, and in b it is 1. Multiply these by δ to get their loss gradients.','(a₁,a₂,δ)=(2,.5,−1.5) → (∂w₁,∂w₂,∂b)=(−3,−.75,−1.5)'),
 step('64 个权重怎么放','Where 64 weights live','举个整齐的例子，8 个输入全连接到 8 个输出，W 就是 8×8。每一行是一个输出神经元收的 8 条边。偏置另外放 8 个，不包含在 64 个权重里。','For 8 inputs fully connected to 8 outputs, W is 8×8. Each row holds the eight incoming weights of one output neuron. There are eight extra biases.','W: 8×8 · a: 8×1 · δ: 8×1 · ∂C/∂W = δ aᵀ : 8×8'),
 step('向前一层继续传','Send a gradient to the preceding layer','同一个输入会喂给多个输出，得把它从各个输出收到的梯度贡献加起来。这就是 Wᵀδ。再乘激活导数，才能得到对这一层激活前的 z 的梯度。','An input can feed many outputs. Add the gradient contributions from all those outputs to get Wᵀδ, then multiply by the local activation derivative to obtain the gradient with respect to preactivation z.','δᴸ = ∇ₐC ⊙ σ′(zᴸ)')],
 [t('a₂=0 时，是不是整个神经元都不更新？','If a₂=0, does the whole neuron stop updating?'),t('不会。只有 w₂ 这一条边的梯度是零。w₁ 和偏置仍可能更新。','No. Only the w₂ edge has zero gradient. w₁ and the bias can still update.')],
 ({a,b,delta,__scene})=>{
 const u=a*delta,v=b*delta;
 let g=txt(29,27,t('输入','Inputs'))+txt(238,27,t('局部反传','Local backward pass'))+txt(449,27,t('梯度','Gradients'));
 for(const [y,label,value] of [[70,'a₁',a],[142,'a₂',b]])g+=rect(29,y-19,86,37,'pill')+txt(72,y+5,label+' = '+n(value,1),'','middle')+line(115,y,246,107,'curve');
 g+=dot(260,107,26,'accent')+txt(254,112,'δ')+txt(238,151,'δ = '+n(delta,1),'small');
 for(const [y,label,value] of [[71,'W₁',u],[115,'W₂',v],[159,'b',delta]])g+=line(287,107,416,y,Math.abs(value)<.05?'ghost':'trace')+rect(416,y-16,112,33,'pill')+txt(472,y+5,label+' → '+n(value),'','middle');
 if(__scene?.flow===2)g+=dot(395,114,4,'signal');
 if(__scene?.flow===3)g+=dot(260,107,8,'signal');
 return [graph(g,t('一个神经元对两个权重和一个偏置的梯度','Gradients for two weights and a bias of one neuron')),t(`两个权重梯度为 ${n(u)}、${n(v)}，偏置梯度为 ${n(delta)}。`,`Weight gradients: ${n(u)} and ${n(v)}. Bias gradient: ${n(delta)}.`)];
 });
 lesson('integral',t('积分：小块累加','Integrals'),t('把许多很薄的长方形加起来','Add up many thin rectangles'),
 t('导数问眼前变得有多快，积分问沿一段路总共积累了多少。拖动切分数量，让矩形慢慢贴近曲线。','A derivative asks how fast things change here. An integral asks how much accumulates over an interval. Increase the rectangle count and watch them fill the curve.'),
 [range('pieces',t('切成几份','Rectangles'),1,28,1,5),range('b',t('区间终点 b','Right endpoint b'),.5,3,.05,2),select('sample',t('用哪个点的高度','Sample height'),[t('左端点','Left end'),t('中点','Midpoint'),t('右端点','Right end')])],
 '∫₀ᵇ x² dx = limₙ→∞ Σ f(xᵢ*)·Δx = b³/3 · Δx = b/n',
 t('这里曲线非负，因此积分就是面积。一般定积分算带正负号的累积量，曲线在横轴下方的部分会减掉。','Here the function is nonnegative, so the integral is area. In general the integral is signed accumulation and contributions below the axis subtract.'),
 [step('把宽度切小','Slice the width','在 [0,2] 切成两份。每一块的宽度是 1，高度从 f(x)=x² 里选。','Split [0,2] into two equal slices. Each has width 1, with height sampled from f(x)=x².','Δx = (2−0)/2 = 1'),
 step('选高度，再相乘相加','Choose a height, then multiply and sum','左端点 x=0、1 对应高度 0、1，总面积只有 1。右端点 1、2 给出 5。样本选法不同，所以粗估有差。','Left ends 0 and 1 give area 1. Right ends 1 and 2 give area 5. Coarse estimates differ because the sample points differ.','Left: 0×1 + 1×1 = 1   ·   Right: 1×1 + 4×1 = 5'),
 step('从近似接回精确值','Compare with the exact answer','把份数越切越多，左估和右估就靠到同一个面积。x³/3 的导数是 x²，所以精确面积可以用原函数在端点相减。','As the slices narrow, left and right estimates approach the same area. Since x³/3 has derivative x², subtract the antiderivative at the endpoints.','[x³/3]₀² = 8/3 ≈ 2.667')],
 [t('为什么这里用右端点，总是比实际面积大？','Why do right endpoints overestimate here?'),t('x² 在 [0,b] 单调增加。每个小区间右边取的是区间里最高的一点，矩形会盖过曲线。','x² increases over [0,b]. The right end is the maximum on each subinterval, so each rectangle covers too much.')],
 ({pieces,b,sample})=>{
 const width=b/pieces,X=x=>52+x*145,Y=y=>208-y*18.5;
 let estimate=0,a=line(43,Y(0),511,Y(0))+line(X(0),24,X(0),220);
 for(let i=0;i<pieces;i++){const h=((i+[0,.5,1][sample])*width)**2;estimate+=h*width;a+=rect(X(i*width),Y(h),width*145,Y(0)-Y(h),'shade2')+line(X(i*width),Y(h),X((i+1)*width),Y(h),'trace');}
 a+=poly(Array.from({length:73},(_,i)=>{const x=i/24;return[X(x),Y(x*x)];}))+txt(X(b),225,n(b,1),'small','middle')+txt(33,27,t('实线为 x²，朱色块为面积近似','Curve: x² · Red rectangles: area estimate'));
 return [graph(a,t('用矩形近似曲线下方的面积','Rectangles approximating the area under a curve')),t(`近似面积 ${n(estimate,3)}，精确值 ${n(b**3/3,3)}，差 ${n(estimate-b**3/3,3)}。`,`Estimate ${n(estimate,3)}. Exact ${n(b**3/3,3)}. Difference ${n(estimate-b**3/3,3)}.`)];
 });
 return notes;
}
