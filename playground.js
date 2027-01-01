/* Homepage playground. Each study shares a pixel canvas and a single, visibility-gated clock. */
(() => {
  const root = document.getElementById('game-lab');
  if (!root) return;
  const W=504, H=216, lime='#c1f66b', amber='#ff9f59', ivory='#fff4d4', dark='#122d29';
  const base='https://github.com/siempre-2004/';
  const pages=[
    ['ai-prairie','EcoSystem_VisualStudio#what-if-the-sheep-started-with-more-grass'],
    ['mini-games','PolyCollision_VisualStudio#start-with-squares'],
    ['skytiles','SkyTiles_VisualStudio#a-slower-camera']
  ];
  root.innerHTML=`
    <div class="gl-top"><h2 id="gl-title"></h2>
      <div class="gl-tabs" role="group"><button type="button"></button><button type="button"></button><button type="button"></button></div>
    </div>
    <div class="gl-stage">
      <canvas tabindex="0" role="application" aria-describedby="gl-hint gl-state" width="504" height="216"></canvas>
      <output id="gl-state" class="gl-status" aria-live="off"></output>
      <button type="button" class="gl-pause"></button>
    </div>
    <div class="gl-foot">
      <button type="button" class="gl-action"></button>
      <p class="gl-hint" id="gl-hint"></p>
      <div class="gl-links"><a></a><a target="_blank" rel="noopener noreferrer"></a></div>
    </div>`;
  const q=s=>root.querySelector(s), canvas=q('canvas'), ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)return;
  const tabs=[...root.querySelectorAll('.gl-tabs button')], action=q('.gl-action'), pause=q('.gl-pause'), status=q('output');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let zh=document.documentElement.lang.startsWith('zh'), stopped=document.querySelector('#motion-toggle')?.getAttribute('aria-pressed')==='true';
  let userPause=false, active=false, mode=0, frame=0, prev=0, time=0, drag=null;
  const sceneNames=['prairie','collision','skytiles'];
  mode=Math.max(0,sceneNames.indexOf(new URLSearchParams(location.search).get('scene')));
  canvas.style.touchAction=mode===0?'pan-y':'none';
  const manual=[false,false,false];
  const elapsed=[0,0,0];
  const tr=(cn,en)=>zh?cn:en;
  const freeze=()=>stopped||media.matches||userPause;
  const n=Math.round, cap=(v,l,h)=>Math.max(l,Math.min(v,h));
  const xy=(x,y)=>[n(x),n(y)];
  let seed=127;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  let c=ctx;
  function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(n(x),n(y),n(w),n(h));}
  function path(points){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));}
  function stroke(points,color,w=1){path(points);c.strokeStyle=color;c.lineWidth=w;c.stroke();}
  function poly(points,color){path(points);c.closePath();c.fillStyle=color;c.fill();}
  function light(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    box(x-r,y-r,2*r,2*r,g);
  }
  function cache(draw){
    const layer=document.createElement('canvas');layer.width=W;layer.height=H;
    c=layer.getContext('2d');draw();c=ctx;return layer;
  }
  function signal(text,warn=false){
    if(status.textContent!==text)status.textContent=text;
    if(status.dataset.alert!==String(warn))status.dataset.alert=String(warn);
  }
  function animateBits(){
    for(let i=0;i<33;i++){
      const x=(i*89+12*Math.sin(i+time*.6)+W)%W, y=(i*73+11*Math.cos(i+time*.8)+H)%H;
      if(Math.sin(time*1.6+i)>.3){light(x,y,5,'#c1f66b66');box(x,y,1,1,'#e1ff99');}
    }
  }
  function tree(x,y,s,lit){
    c.save();c.translate(n(x),n(y));c.scale(s,s);
    box(-8,-2,21,4,'#102b2777');box(-2,-12,4,12,'#644e36');
    for(let i=0;i<3;i++){
      const r=10-i*2,b=-5-i*7;
      poly([[-r,b],[0,b-16],[r,b],[2,b+2]],lit?'#21614a':'#103933');
      poly([[-r,b],[0,b-16],[2,b-6],[-3,b-3]],lit?'#4b8a52':'#225441');
      box(-r,b,6,2,lit?'#7ea95d':'#37684a');box(-3,b-11,4,2,lit?'#a8c96b':'#59835b');
    }
    c.restore();
  }
  function meadow(){
    seed=9013;
    box(0,0,W,H,'#163d34');
    light(165,83,242,'#609850a0');light(399,71,150,'#8fb4506a');
    for(let i=0;i<2400;i++){
      const x=random()*W,y=random()*H;
      box(x,y,2+random()*11,2,random()<.5?'#b9d36d14':'#001a2422');
      if(i%11===0){box(x,y,1,3,'#a8db6845');box(x+2,y-1,1,3,'#97c66655');}
    }
    for(let i=0;i<8;i++){
      const x=i*82-139;
      poly([[x,0],[x+26,0],[x+149,H],[x+84,H]],'#fcffb509');
    }
    for(let x=-8;x<W+18;x+=9+random()*9){
      tree(x,8+random()*17,.8+random()*.7,random()>.6);
      tree(x,H+random()*19,.5+random()*.6,random()>.5);
    }
    for(let y=42;y<H-15;y+=14){tree(4,y,.9+random()*.55,y%3===0);tree(W-8,y,1+random()*.4,false);}
    for(let i=0;i<63;i++){
      const x=20+random()*(W-40),y=30+random()*(H-50);
      box(x,y,1,4,'#8fbd60');box(x-1,y,3,2,i%2?'#eebe6c':'#f4eed2');
    }
  }
  // 17 × 9 tiles. The rock ridge leaves a single crossing at row 5.
  const point=k=>[44+k%17*26,28+Math.floor(k/17)*20];
  const stone=k=>k%17===8&&Math.floor(k/17)!==5;
  const cell=(x,y)=>cap(n((x-44)/26),0,16)+17*cap(n((y-28)/20),0,8);
  const distance=(a,b)=>Math.abs(a%17-b%17)+Math.abs(Math.floor(a/17)-Math.floor(b/17));
  function search(from,to,enemy){
    const open=new Set([from]), closed=[], cost={[from]:0}, parent={};
    const f=k=>cost[k]+distance(k,to);
    while(open.size){
      const k=[...open].reduce((a,b)=>f(a)<=f(b)?a:b);
      open.delete(k);closed.push(k);
      if(k===to){
        const route=[k];
        while(route[0]!==from)route.unshift(parent[route[0]]);
        return {closed,route};
      }
      for(const v of [k-17,k+17,k-1,k+1]){
        if(v<0||v>=153||distance(k,v)!==1||stone(v))continue;
        const g=cost[k]+1+(enemy===null?0:Math.max(0,3-distance(v,enemy))*5);
        if(g<(cost[v]??Infinity)){parent[v]=k;cost[v]=g;open.add(v);}
      }
    }
  }
  function pasture(){
    meadow();
    for(let i=0;i<153;i++){
      const [x,y]=point(i);
      if(!stone(i)){box(x-1,y-1,2,2,'#d7f8ad50');continue;}
      const b=x+n(random()*4)-2;
      box(b-11,y-1,25,11,'#1d362c');
      poly([[b-13,y+4],[b-8,y-9],[b+5,y-10],[b+12,y],[b+10,y+8],[b-7,y+9]],'#51655b');
      poly([[b-13,y+3],[b-8,y-9],[b+5,y-10],[b+8,y-6],[b-4,y+1]],'#9aa487');
      box(b-7,y-10,11,3,'#b4ce77');box(b+5,y-5,4,4,'#7c9164');
    }
    // A warm window marks the shelter.
    box(55,157,31,17,'#90563e');box(57,158,24,16,'#c78c53');
    box(64,162,9,12,'#6c422d');box(74,161,6,6,'#ffe996');
    box(76,144,5,12,'#a6724c');
    poly([[49,158],[68,141],[89,158]],'#6c4033');
    poly([[49,155],[67,138],[87,155]],'#dc6b3d');
    stroke([[49,155],[67,138],[85,155]],'#ffa55b',3);
    light(75,163,26,'#ffa84773');
  }
  const wool=[
    '    wwwww      ','  wwiwwiww  b  ',' wiiwwwwiwwbbb ','wwwwwwwwwwbbbb ',
    'iwwwwwwwwwbbib ',' wwiwwwiwwbbbbb','  wwwwwww  bbb ','   b    b      '
  ];
  const wolfArt=[
    '   o   o          ','   oo oo        r ','  oooooo  rrrr rr ',
    '  oboooroooooorrr ','boooooorooooooor  ',' iiiiwoooooroo    ','    oor  r  oo    '
  ];
  function animal(k,wolf,left,walk,location=point(k)){
    const [x,y]=location, palette={w:'#ffeec5',i:'#fffef2',b:'#302e2a',r:'#ae502f',o:amber};
    light(x,y,24,wolf?'#fb793278':'#fff3b338');box(x-14,y+8,28,4,'#0e251f99');
    c.save();c.translate(n(x),n(y));c.scale((wolf?!left:left)?-1:1,1);
    const step=walk?n(Math.sin(time*23)*2):0;
    for(const a of [-7,5])box(a+(a>0?step:-step),4,3,6,palette.b);
    c.translate(0,walk?-Math.abs(step):0);
    (wolf?wolfArt:wool).forEach((row,j)=>[...row].forEach((key,i)=>{
      if(palette[key])box(i*2-(wolf?18:15),j*2-10,2,2,palette[key]);
    }));
    c.restore();
  }
  const home=7*17+1, food=3*17+13, start=5*17+2;
  let sheep=start, grass=food, wolf=null, plan, leg=0, facing=false, pauseAt=0, flash=0;
  function route(){
    plan=search(sheep,wolf===null?grass:home,wolf);leg=0;pauseAt=0;flash=time;
  }
  route();
  function drawPrairie(dt){
    const threat=wolf!==null, trail=plan.route, color=threat?amber:lime;
    const age=time-flash, waiting=!freeze()&&age<.45&&flash>0;
    const [gx,gy]=point(grass);
    light(gx,gy,30,'#ceff6566');
    for(let i=-1;i<=1;i++)stroke([[gx,gy+5],[gx+i*9,gy-6],[gx+i*10,gy-10]],lime,3);
    const count=waiting?Math.floor(plan.closed.length*age/.45):plan.closed.length;
    for(const k of plan.closed.slice(0,count)){
      const [x,y]=point(k);
      box(x-11,y-8,23,17,color+'28');box(x-1,y-1,2,2,color+'b0');
    }
    const travel=threat?6.6:3.1;
    if(!waiting&&leg<trail.length-1)leg=Math.min(trail.length-1,leg+dt*travel);
    const index=Math.floor(leg), next=trail[index+1], rest=next===undefined;
    sheep=trail[index];
    const [x,y]=point(sheep), [tx,ty]=point(next??sheep);
    const pos=xy(x+(tx-x)*(leg-index),y+(ty-y)*(leg-index));
    if(tx!==x)facing=tx<x;
    else if(threat&&!rest)facing=point(wolf)[0]>=x;
    if(!waiting){
      c.setLineDash([5,4]);c.lineDashOffset=-time*18;
      stroke([pos,...trail.slice(index+1).map(point)],color,2);c.setLineDash([]);c.lineDashOffset=0;
    }
    if(threat){
      const [wx,wy]=point(wolf);
      light(wx,wy,56,'#ff793534');
      animal(wolf,true,wx>x,false);
      if(age<1)for(let i=-1;i<=1;i++)stroke([[wx+i*6,wy-16],[wx+i*10,wy-22]],amber,2);
    }
    animal(sheep,false,facing,!rest&&!waiting&&dt>0,pos);
    signal((threat?rest?tr('回到羊舍','Safe'):tr('避开狼','Fleeing'):rest?tr('吃草','Grazing'):tr('找草','Foraging'))+'   ·   A*  '+count+tr(' 格',' tiles'),threat&&!rest);
    if(rest&&!threat&&!freeze()){
      pauseAt+=dt;
      if(pauseAt>2.6){grass=sheep%17<8?food:2*17+3;route();}
    }
  }

  // Project both sets of vertices onto each edge normal. A positive gap means separation.
  const A=[186,85], B=[293,125];
  const diamond=([x,y])=>[[x-66,y],[x,y-48],[x+66,y],[x,y+48]];
  const project=(vertices,[u,v])=>{
    const d=vertices.map(([x,y])=>x*u+y*v);
    return [Math.min(...d),Math.max(...d)];
  };
  function interval(a,b,axis){
    const left=project(a,axis), right=project(b,axis);
    return {axis,left,right,gap:Math.max(right[0]-left[1],left[0]-right[1])};
  }
  function sat(a,b){
    const axes=[];
    for(const vertices of [a,b])vertices.forEach(([x,y],i)=>{
      const [u,v]=vertices[(i+1)%vertices.length], len=Math.hypot(u-x,v-y);
      axes.push(interval(a,b,[(v-y)/len,(x-u)/len]));
    });
    return axes.reduce((p,k)=>p.gap>=k.gap?p:k);
  }
  function slab([x,y],fill,hit,boxOn){
    const pts=diamond([x,y]);
    light(x,y,94,fill+'35');
    if(boxOn){
      box(x-66,y-48,132,96,fill+'16');c.setLineDash([3,3]);
      stroke([[x-66,y-48],[x+66,y-48],[x+66,y+48],[x-66,y+48],[x-66,y-48]],fill+'ab');c.setLineDash([]);
    }
    poly(pts,fill+'67');
    const [l,t,r,b]=pts, p=[x+5,y-8];
    poly([l,t,p],fill+'b9');poly([t,p,r],fill+'78');poly([p,r,b],fill+'2d');
    stroke([l,p,r],fill+'91');stroke([t,p,b],fill+'91');
    stroke([...pts,l],hit?ivory:fill,2);
    for(const [u,v] of pts)box(u-2,v-2,4,4,fill);
  }
  function observatory(){
    box(0,0,W,H,'#0b2422');light(250,102,230,'#235745da');
    for(let x=12;x<W;x+=16)for(let y=8;y<H;y+=16){
      box(x,y,1,1,'#b3d99160');
      if((x-12)%64===0&&(y-8)%64===0){box(x-2,y,5,1,'#b3d9914a');box(x,y-2,1,5,'#b3d9914a');}
    }
    for(let i=0;i<38;i++)tree(i%2?W-i%26:i%23,i*19%244,.66+i%11*.08,i%4===0);
  }
  let boxes=true;
  function drawSAT(){
    const a=diamond(A),b=diamond(B), res=sat(a,b);
    const overlap=[[1,0],[0,1]].every(axis=>interval(a,b,axis).gap<=0);
    const hit=res.gap<=1e-8;
    slab(A,lime,hit,boxes);slab(B,amber,hit,boxes);
    c.font='bold 16px monospace';c.textAlign='center';
    for(const [label,[x,y]] of [['A',A],['B',B]]){
      box(x-9,y-10,18,20,'#10241fdb');
      c.fillStyle=ivory;c.fillText(label,x,y+5);
    }
    for(const k of [-1,1]){
      const x=B[0]+k*20;
      stroke([[x-k*4,B[1]-4],[x,B[1]],[x-k*4,B[1]+4]],ivory,2);
    }
    // Rotate the chosen axis into a ruler below the shapes. Both intervals share one scale.
    const {left,right,axis}=res, min=Math.min(left[0],right[0]), max=Math.max(left[1],right[1]);
    const sx=t=>100+(t-min)*304/(max-min);
    const center=[(A[0]+B[0])/2,(A[1]+B[1])/2];
    const at=v=>[center[0]+axis[0]*v,center[1]+axis[1]*v];
    stroke([at(-29),at(29)],ivory+'b0',1);
    for(const [d,y,col] of [[left,193,lime],[right,202,amber]]){
      const u=sx(d[0]),v=sx(d[1]);
      box(100,y,304,1,'#f8ffcf26');box(u,y-1,v-u,3,col);
      box(u,y-3,2,7,col);box(v-2,y-3,2,7,col);
    }
    const low=sx(Math.min(left[1],right[1])),high=sx(Math.max(left[0],right[0]));
    box(low,189,high-low,18,hit?'#d8ff9277':'#ffc69444');
    c.font='bold 10px monospace';c.fillStyle=ivory;c.fillText(hit?tr('接触','HIT'):tr('间隙','GAP'),438,201);
    const verdict=v=>v?tr('重叠','hit'):tr('分离','apart');
    signal((boxes?'AABB '+verdict(overlap)+'   ·   ':'')+'SAT '+verdict(hit),boxes&&overlap&&!hit);
  }
  // A 36 × 18 map. Visibility uses the entire tile rectangle, not its center.
  const camera=[252,108],tw=14,th=12,cw=176,ch=102;
  let cull=false;
  const river=y=>16+Math.sin(y*.47)*4;
  function paintTile(i,j){
    const x=i*tw,y=j*th, bank=Math.abs(i-river(j)), k=(i*701+j*113+i*j*37)%29;
    const height=k=>n(9+Math.sin(k*.29)*2);
    const road=j===height(i)||(i>0&&j===height(i-1));
    if(road){
      box(x,y,tw,th,bank<3?'#875e3e':'#c89661');
      for(let m=0;m<tw;m+=4)box(x+m,y+1,3,10,bank<3?'#cc8d56':'#d6a86e');
      if(bank<3){box(x,y,14,2,'#67422d');box(x,y+10,14,2,'#67422d');}
    }else if(bank<2.1){
      box(x,y,tw,th,bank<1.2?'#286b79':'#369395');
      box(x+1,y+4,7,1,'#83cbb7');box(x+6,y+8,6,1,'#48a6aa');
    }else{
      box(x,y,tw,th,bank<3?'#a29f5a':['#709448','#648b47','#688f44','#6e9345'][k%4]);
      box(x+1,y+2,7,2,'#9cc255');box(x+8,y+7,2,2,'#527c43');
      if((j<4||j>14||i<5||i>29||k<6)&&bank>3)tree(x+7,y+11,.38+k%3*.08,k%5!==0);
      else if(k===16||k===21){
        box(x+2,y+2,10,9,'#744a36');box(x+2,y+3,8,7,'#ebc585');box(x+4,y+6,3,5,'#694137');
        poly([[x,y+4],[x+6,y-3],[x+14,y+4]],'#c55834');box(x+4,y-1,4,2,'#ffb05b');
      }
    }
  }
  function drawMap(){
    const left=camera[0]-cw/2, top=camera[1]-ch/2;
    box(0,0,W,H,'#0d2826');
    let shown=0;
    for(let j=0;j<18;j++)for(let i=0;i<36;i++){
      const x=i*tw,y=j*th;
      const visible=x+tw>left&&x<left+cw&&y+th>top&&y<top+ch;
      if(visible)shown++;
      if(visible||!cull)paintTile(i,j);
      else box(x+6,y+5,2,2,'#386050');
    }
    const shade='#071d238e';
    box(0,0,W,top,shade);box(0,top+ch,W,H-top-ch,shade);
    box(0,top,left,ch,shade);box(left+cw,top,W-left-cw,ch,shade);
    c.strokeStyle=ivory;c.lineWidth=1;c.strokeRect(left+.5,top+.5,cw-1,ch-1);
    for(const i of [1,-1])for(const j of [1,-1]){
      const x=camera[0]+i*cw/2,y=camera[1]+j*ch/2;
      stroke([[x-i*13,y],[x,y],[x,y-j*13]],lime,3);
    }
    const [x,y]=camera;
    box(x-6,y-1,12,2,ivory);box(x-1,y-6,2,12,ivory);
    signal(tr('可见 ','Visible ')+shown+tr(' · 绘制 ','  ·  Drawn ')+(cull?shown:648)+' / 648');
  }
  const layers=[];
  function render(dt=0){
    c=ctx;
    if(dt>0&&!manual[mode]&&mode>0){
      elapsed[mode]+=dt;
      const a=elapsed[mode]*.83;
      if(mode===1){
        B[0]=n(278+48*Math.cos(a)-33*Math.cos(a*2));
        B[1]=n(113+12*Math.cos(a));
      }else{
        camera[0]=n(252+134*Math.sin(a*.62));
        camera[1]=n(108+45*Math.sin(a*1.24));
      }
    }
    if(mode<2){
      if(!layers[mode])layers[mode]=cache(mode===0?pasture:observatory);
      c.drawImage(layers[mode],0,0);
      if(mode===0)drawPrairie(dt);else drawSAT();
      animateBits();
    }else drawMap();
  }
  function update(){
    q('h2').textContent=tr('游戏实验室','Playground');
    q('.gl-tabs').setAttribute('aria-label',tr('选择实验','Choose a scene'));
    const labels=[tr('狼与羊','AI Prairie'),tr('碰撞检测','Collision'),tr('瓦片地图','SkyTiles')];
    tabs.forEach((tab,i)=>{tab.textContent=labels[i];tab.setAttribute('aria-pressed',String(i===mode));});
    canvas.setAttribute('aria-label',labels[mode]);
    q('.gl-hint').textContent=[
      wolf===null?tr('点草地或用方向键移动草丛。','Tap the meadow or use the arrow keys to move the grass.'):tr('点草地或用方向键移动狼，看羊怎么绕路。','Tap or use the arrow keys to move the wolf. Watch the route change.'),
      tr('拖动 B 或按方向键。两条投影何时分开？','Drag B or use the arrow keys. When do the two projections separate?'),
      tr('拖动视窗或按方向键，观察绘制数量。','Drag the view or use the arrow keys. Watch the tile count.')
    ][mode];
    action.textContent=[
      wolf===null?tr('让狼靠近','Bring wolf closer'):tr('移开狼','Remove wolf'),
      boxes?tr('隐藏包围盒','Hide boxes'):tr('显示包围盒','Show boxes'),
      cull?tr('显示全图','Show all tiles'):tr('剔除视窗外瓦片','Cull outside tiles')
    ][mode];
    const pageLink=q('.gl-links a'),code=q('.gl-links a:last-child');
    pageLink.href='./projects/'+pages[mode][0]+'.html?lang='+(zh?'zh':'en');
    pageLink.textContent=tr('项目手记','Project notes')+' ↗';
    code.href=base+pages[mode][1];
    code.textContent=[tr('多种些草','Grow more grass'),tr('试试正方形','Try squares'),tr('调慢相机','Slow the camera')][mode]+' · C++ ↗';
    pause.hidden=stopped||media.matches||(mode===2&&manual[2]);
    pause.textContent=userPause?'▶':'Ⅱ';
    pause.setAttribute('aria-label',userPause?tr('继续播放','Resume animation'):tr('暂停动画','Pause animation'));
    if(active)render();
    sync();
  }
  function tick(now){
    if(prev&&now-prev<31){frame=requestAnimationFrame(tick);return;}
    const dt=prev?Math.min(.08,(now-prev)/1000):0;
    time+=dt;prev=now;render(dt);frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);prev=0;
    if(active&&!document.hidden&&!freeze()&&!(mode===2&&manual[2]))frame=requestAnimationFrame(tick);
  }
  function move(x,y){
    if(mode===2&&!manual[2]){cancelAnimationFrame(frame);pause.hidden=true;}
    manual[mode]=true;
    if(mode===0){
      const k=cell(x,y);
      if(stone(k)||k===(wolf??grass)||k===home)return;
      if(wolf!==null){if(k===sheep)return;wolf=k;}else grass=k;
      route();
    }else if(mode===1){
      B[0]=cap(n(x),83,421);B[1]=cap(n(y),55,134);
    }else{
      camera[0]=cap(n(x),cw/2+2,W-cw/2-2);camera[1]=cap(n(y),ch/2+2,H-ch/2-2);
    }
    render();
  }
  action.addEventListener('click',()=>{
    if(mode===0){
      wolf=wolf===null?(sheep%17<14?sheep+2:sheep-2):null;
      if(wolf!==null&&stone(wolf))wolf++;
      route();
    }else if(mode===1)boxes=!boxes;
    else cull=!cull;
    update();
  });
  tabs.forEach((tab,i)=>tab.addEventListener('click',()=>{
    mode=i;drag=null;canvas.style.touchAction=i===0?'pan-y':'none';
    const url=new URL(location.href);
    url.searchParams.set('scene',sceneNames[i]);url.hash='game-lab';
    history.replaceState(history.state,'',url);
    update();
  }));
  pause.addEventListener('click',()=>{userPause=!userPause;update();});
  function local(e){
    const r=canvas.getBoundingClientRect();
    return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    if(mode===2){cancelAnimationFrame(frame);pause.hidden=true;}
    manual[mode]=true;
    const [x,y]=local(e), [u,v]=mode===1?B:camera;
    const inside=mode===1?Math.abs(x-u)/66+Math.abs(y-v)/48<=1:mode===2&&Math.abs(x-u)<=cw/2&&Math.abs(y-v)<=ch/2;
    drag={id:e.pointerId,x:inside?x-u:0,y:inside?y-v:0};
    canvas.setPointerCapture(e.pointerId);
    if(!inside)move(x,y);
  });
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerId!==drag?.id)return;
    const [x,y]=local(e);move(x-drag.x,y-drag.y);
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;});
  canvas.addEventListener('keydown',e=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!d)return;
    e.preventDefault();e.stopPropagation();
    const [x,y]=mode===0?point(wolf??grass):mode===1?B:camera;
    let tx=x+d[0]*(mode===0?26:5),ty=y+d[1]*(mode===0?20:5);
    if(mode===0&&stone(cell(tx,ty)))tx+=d[0]*26;
    move(tx,ty);
  });
  root.setAttribute('aria-labelledby','gl-title');
  window.addEventListener('portfolio-language',e=>{zh=e.detail.lang==='zh';update();});
  window.addEventListener('portfolio-motion',e=>{stopped=e.detail.paused;update();});
  media.addEventListener('change',update);
  document.addEventListener('visibilitychange',sync);
  if('IntersectionObserver' in window)new IntersectionObserver(items=>{active=items[0].isIntersecting;if(active)render();sync();}).observe(root);
  else active=true;
  root.hidden=false;
  update();
})();
