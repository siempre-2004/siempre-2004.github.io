/* A live, two-shape illustration of the same projection test as collision.cpp. */
(() => {
  const source = 'https://github.com/siempre-2004/';
  function diamond(x,y) {
    return [[x,y-48],[x+62,y],[x,y+48],[x-62,y]];
  }
  function interval(shape,axis) {
    const dots = shape.map(([x,y]) => x*axis[0]+y*axis[1]);
    return [Math.min(...dots), Math.max(...dots)];
  }
  function overlap(a,b) {
    return a[0]<=b[1] && b[0]<=a[1];
  }
  function sat(a,b) {
    return [a,b].every(shape => shape.every(([x,y],i) => {
      const next = shape[(i+1)%shape.length];
      const normal = [y-next[1],next[0]-x];
      return overlap(interval(a,normal),interval(b,normal));
    }));
  }

  function layout({detail:{lang}}) {
    const q = selector => document.querySelector(selector);
    const t = (zh,en) => lang==='zh'?zh:en;
    const top = q('.case-top');
    if (!top || top.querySelector('.mini-lab')) return;
    top.querySelector('.eyebrow').textContent = t('游戏编程手记','Game programming notes');
    top.querySelector('.case-summary').textContent = t('子弹擦过章鱼的那一帧，怎样才算命中？','When a shot grazes the octopus, what counts as a hit?');
    top.querySelector('.tags').innerHTML = ['C++','raylib','Unity','OpenGL'].map(v=>'<span class="tag">'+v+'</span>').join('');
    const lab = document.createElement('figure');
    lab.className='mini-lab';
    lab.innerHTML = `<svg viewBox="0 0 440 215" aria-hidden="true">
      <defs><pattern id="mini-grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#bccdc6" stroke-opacity=".13"/></pattern></defs>
      <rect width="440" height="215" fill="url(#mini-grid)"/>
      <g class="object-a"><rect x="90" y="30" width="124" height="96"/><polygon/><text x="152" y="83">A</text></g>
      <g class="object-b"><rect y="80" width="124" height="96"/><polygon/><text y="133">B</text></g>
      <path d="M22 193H418" stroke="#a5b7b0" stroke-opacity=".4"/><path class="proj-a"/><path class="proj-b"/>
    </svg><figcaption><label for="mini-distance">${t('移动 B，观察碰撞','Move B to test contact')}</label><input id="mini-distance" type="range" min="152" max="343" value="250"><output aria-live="polite"></output>
    <a class="mini-source" style="grid-column:1/-1;justify-self:start" href="https://github.com/siempre-2004/PolyCollision_VisualStudio#start-with-squares" target="_blank" rel="noopener noreferrer">${t('在 C++ 里把多边形换成正方形','Try squares in C++')} ↗</a></figcaption>`;
    top.append(lab);
    const a=diamond(152,78),input=lab.querySelector('input'),status=lab.querySelector('output');
    function update() {
      const x=Number(input.value), b=diamond(x,128);
      const boxes = [[1,0],[0,1]].every(axis=>overlap(interval(a,axis),interval(b,axis)));
      const contact=sat(a,b);
      lab.querySelector('.object-a polygon').setAttribute('points',a.join(' '));
      lab.querySelector('.object-b polygon').setAttribute('points',b.join(' '));
      lab.querySelector('.object-b rect').setAttribute('x',x-62);
      lab.querySelector('.object-b text').setAttribute('x',x);
      lab.querySelector('.proj-a').setAttribute('d','M90 188h124');
      lab.querySelector('.proj-b').setAttribute('d','M'+(x-62)+' 198h124');
      const state=(hit)=>hit?t('重叠','overlap'):t('分离','apart');
      const msg='AABB · '+state(boxes)+'　 /　 SAT · '+state(contact);
      if(status.value!==msg) status.value=msg;
    }
    input.addEventListener('input',update);update();
    function reference(section,repo,file,label) {
      const link=document.createElement('a');
      link.className='mini-source';
      link.href=source+repo+'/blob/main/'+file;
      link.textContent=label+' ↗';
      section.append(link);
    }
    const collision=q('#collision'),octopus=q('#octopus');
    collision.querySelector('.case-lead').textContent=t('我依次取两个凸多边形每条边的法线，把所有顶点投影到这条轴上。如果两段投影之间有空隙，函数就提前返回。代码里用严格小于号判断分离，所以刚好碰到边也算接触。','I test the edge normals of both convex polygons. For each axis I project every vertex and compare the two intervals. A gap ends the test early. The strict less-than comparison means touching edges count as contact.');
    reference(collision,'PolyCollision_VisualStudio','playground/src/collision.cpp','C++ / collision.cpp');
    const lead=octopus.querySelector('.case-lead');
    lead.textContent=t('击中章鱼一次，最后一格就会变灰。切到 40 点血，看看同一个绘制函数怎样把血条排成四行。','Hit the Kraken to turn the last segment grey. Switch to 40 HP to see the same drawing function fill four rows.');
    const box=document.createElement('div');box.className='krLab';box.id='raylib-hp';
    box.innerHTML=`<div><button class="krTarget" aria-label="${t('射击章鱼','Shoot the Kraken')}"><svg viewBox="0 0 260 124" aria-hidden="true">
    <path d="M0 64H260" stroke="#89afd3" stroke-dasharray="2 9"/><circle cx="19" cy="64" r="5" fill="#ffe790"/>
    <g fill="none" stroke="#bc91ea" stroke-width="9" stroke-linecap="round"><path d="M160 69q-11 44-34 17M176 68q-8 51-22 36M191 68q7 47 20 35M205 68q21 47 37 13"/></g>
    <path fill="#cdabff" d="M148 78V51a35 35 0 0 1 70 0v27Z"/><path fill="#2c2247" d="M161 47h9v14h-9zm27 0h9v14h-9z"/><rect x="145" y="13" width="75" height="70" stroke="#ffdfa1" fill="none" stroke-dasharray="4 4"/></svg>
    <span class="krCells"></span><output></output></button>
    <div class="krActions"><button>${t('发射','Fire')}</button><button>40 HP</button><button>${t('重置','Reset')}</button></div></div>
    <div><small>game.cpp　/　raylib</small><pre><code><span>CheckCollisionRecs(rect1, rect2)</span>
<span>bullets[i].active = false;
PlaySound(hitSound);
boss.hp--;</span>

<span>if (i_actualrow &lt;= health)
    DrawRectangleRec(segment, DARKPURPLE);
else
    DrawRectangleRec(segment, DARKGRAY);</span></code></pre><a href="${source}ClionMac_Kill_the_Kraken/blob/main/game.cpp#L507">${t('查看 DrawHealthBar 源码','View DrawHealthBar')} ↗</a></div>`;
    lead.after(box);
    const [target,fire,mode,reset]=box.querySelectorAll('button'),lines=box.querySelectorAll('code span');
    let max=20,hp=max,busy=false;
    function mark(i){lines.forEach((line,j)=>line.classList.toggle('active',j===i))}
    function paint(){
      box.querySelector('.krCells').innerHTML='<i></i>'.repeat(hp)+'<i class="empty"></i>'.repeat(max-hp);
      box.querySelector('output').textContent=hp+' / '+max+' HP';
      target.disabled=fire.disabled=!hp;
    }
    function shot(){
      if(busy||!hp)return;
      busy=true;mode.disabled=reset.disabled=true;mark(0);
      box.querySelector('circle').animate([{transform:'translateX(0)'},{transform:'translateX(122px)'}],310);
      setTimeout(()=>{mark(1);hp--;target.animate([{opacity:.5},{opacity:1}],220)},310);
      setTimeout(()=>{mark(2);paint();busy=mode.disabled=reset.disabled=false},560)
    }
    fire.onclick=target.onclick=shot;
    reset.onclick=()=>{hp=max;paint();mark(-1)};
    mode.onclick=()=>{mode.textContent=max+' HP';max=max===20?40:20;reset.onclick()};
    paint();
    reference(octopus,'ClionMac_Kill_the_Kraken','game.cpp','C++ / game.cpp');
    const gl=document.createElement('section');gl.id='opengl';gl.className='case-section mini-gl';
    gl.innerHTML='<h2>'+t('OpenGL：把法线画出来','Drawing normals in OpenGL')+'</h2><p>'+t('在单独的 Nonlinear Game Engine 图形练习中，Prim.cpp 用 UV 坐标把纹理贴到三角形或四边形上。检查面的朝向时，我可以直接看一条线：它从面上的一点出发，终点是这个点加上法线。','In the separate Nonlinear Game Engine exercise, Prim.cpp supplies UVs and vertices for textured triangles or quads. A diagnostic line makes the surface orientation visible: it starts at a point on the face and ends at that point plus the normal.')+'</p><pre><code>glBegin(GL_LINES);\n  glVertex3dv(p0);\n  glVertex3dv(p1);\nglEnd();</code></pre>';
    reference(gl,'Nonlinear-Game-Engine','Prim.cpp','OpenGL / Prim.cpp');
    q('#asteroid').after(gl);
    const anchor=document.createElement('a');anchor.href='#opengl';anchor.textContent='04 · OpenGL';q('.case-sidebar nav').append(anchor);
  }
  window.addEventListener('portfolio-language',layout);
})();
