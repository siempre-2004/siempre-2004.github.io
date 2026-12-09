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
    top.querySelector('.tags').innerHTML = ['C++','AABB','SAT','OpenGL'].map(v=>'<span class="tag">'+v+'</span>').join('');
    const lab = document.createElement('figure');
    lab.className='mini-lab';
    lab.innerHTML = `<svg viewBox="0 0 440 215" aria-hidden="true">
      <defs><pattern id="mini-grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#bccdc6" stroke-opacity=".13"/></pattern></defs>
      <rect width="440" height="215" fill="url(#mini-grid)"/>
      <g class="object-a"><rect x="90" y="30" width="124" height="96"/><polygon/><text x="152" y="83">A</text></g>
      <g class="object-b"><rect y="80" width="124" height="96"/><polygon/><text y="133">B</text></g>
      <path d="M22 193H418" stroke="#a5b7b0" stroke-opacity=".4"/><path class="proj-a"/><path class="proj-b"/>
    </svg><figcaption><label for="mini-distance">${t('移动 B，观察碰撞','Move B to test contact')}</label><input id="mini-distance" type="range" min="152" max="343" value="250"><output aria-live="polite"></output></figcaption>`;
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
    octopus.querySelector('.case-lead').textContent=t('《Kill the Kraken》里，我把子弹和目标各自的矩形传给 raylib 的 CheckCollisionRecs。子弹对 Boss、小怪和炸弹分别检测；玩家撞上炸弹则走另一条处理分支。包围盒覆盖整块精灵区域，图像边缘的透明像素也可能被算作命中。','In Kill the Kraken I pass the projectile and target rectangles to raylib’s CheckCollisionRecs. Shots are tested against the boss, minions and bombs. Player contact with a bomb has its own handler. Because the box covers the sprite region, a transparent corner can still register a hit.');
    reference(octopus,'ClionMac_Kill_the_Kraken','game.cpp','C++ / game.cpp');
    const gl=document.createElement('section');gl.id='opengl';gl.className='case-section mini-gl';
    gl.innerHTML='<h2>'+t('OpenGL：把法线画出来','Drawing normals in OpenGL')+'</h2><p>'+t('在单独的 Nonlinear Game Engine 图形练习中，Prim.cpp 用 UV 坐标把纹理贴到三角形或四边形上。检查面的朝向时，我可以直接看一条线：它从面上的一点出发，终点是这个点加上法线。','In the separate Nonlinear Game Engine exercise, Prim.cpp supplies UVs and vertices for textured triangles or quads. A diagnostic line makes the surface orientation visible: it starts at a point on the face and ends at that point plus the normal.')+'</p><pre><code>glBegin(GL_LINES);\n  glVertex3dv(p0);\n  glVertex3dv(p1);\nglEnd();</code></pre>';
    reference(gl,'Nonlinear-Game-Engine','Prim.cpp','OpenGL / Prim.cpp');
    q('#asteroid').after(gl);
    const anchor=document.createElement('a');anchor.href='#opengl';anchor.textContent='04 · OpenGL';q('.case-sidebar nav').append(anchor);
  }
  window.addEventListener('portfolio-language',layout);
})();
