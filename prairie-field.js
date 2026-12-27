(() => {
  const cols=17, rows=9, start=5*cols+2, grass=3*cols+13, shelter=7*cols+1;
  const walls=new Set([0,1,2,3,4,6,7,8].map(y=>y*cols+8));
  function route(from,to) {
    const open=[from], closed=new Set(), parent=new Map(), cost=new Map([[from,0]]), visited=[];
    const score=n=>cost.get(n)+Math.abs(n%cols-to%cols)+Math.abs(Math.floor(n/cols)-Math.floor(to/cols));
    while(open.length) {
      const n=open.reduce((a,b)=>score(b)<score(a)?b:a);
      open.splice(open.indexOf(n),1); visited.push(n);
      if(n===to) {
        const path=[n];while(parent.has(path[0]))path.unshift(parent.get(path[0]));
        return {path,visited};
      }
      closed.add(n);
      for(const [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0]]) {
        const x=n%cols+dx,y=Math.floor(n/cols)+dy,k=y*cols+x;
        if(x<0||y<0||x>=cols||y>=rows||walls.has(k)||closed.has(k))continue;
        const g=cost.get(n)+1;
        if(g<(cost.get(k)??Infinity)){cost.set(k,g);parent.set(k,n);if(!open.includes(k))open.push(k);}
      }
    }
    return {path:[],visited};
  }
  let stop=()=>{};
  function mount({detail:{lang}}) {
    stop();
    const t=(zh,en)=>lang==='zh'?zh:en;
    const top=document.querySelector('.case-top');
    if(!top||top.querySelector('.field-study'))return;
    top.querySelector('.case-summary').textContent=t('狼一靠近，羊就放弃眼前的草。下一条路从哪里开始？','A wolf approaches. The sheep abandons its grass. Where does its next path begin?');
    const lab=document.createElement('figure');lab.className='field-study';
    const names=[t('觅食','Forage'),t('进食','Graze'),t('逃跑','Escape')];
    lab.innerHTML=`<figcaption>${t('羊的决策与路径 · 交互示意','Sheep decisions & routes · interactive study')}</figcaption>
    <svg viewBox="0 0 408 216" role="img" aria-label="${t('羊在草地网格上搜索路径，绕过石脊','A sheep searches the meadow for a route around a rocky ridge')}">
    <defs><pattern id="field-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 2V0H2" fill="none" stroke="currentColor" opacity=".32"/></pattern></defs>
    <rect width="408" height="216" fill="url(#field-grid)"/><g class="stones"></g><g class="explored"></g>
    <polyline class="trail"/><g transform="translate(324 84)" stroke="#759350" fill="none" stroke-width="2"><path d="M-6 5l-4-8m9 8V-6m3 11 5-9"/></g>
    <g class="agent"><ellipse cy="1" rx="8" ry="5.6" fill="#eee6c9" stroke="#4b5240"/><path d="M-5 5v3m8-3v3" stroke="#4b5240" stroke-width="2"/><circle cx="7" cy="0" r="3.5" fill="#505646"/></g>
    <g class="wolf" fill="#ba774f"><path d="M-8 1l-6-5 2 8 6 1 9 1 5-4 5-1-4-3-1-4-4 3-11-1z"/></g></svg>
    <div class="state-track">${names.map(n=>'<span>'+n+'</span>').join('')}<i aria-hidden="true">▴</i></div>
    <div class="field-controls"><button type="button" class="threat"></button><button type="button" class="playback"></button><small>A* · f = g + h</small></div>
    <div class="field-controls"><a class="text-link" style="font-size:.85rem" href="https://github.com/siempre-2004/EcoSystem_VisualStudio#what-if-the-sheep-started-with-more-grass" target="_blank" rel="noopener noreferrer">${t('在 C++ 里多种些草','Start with more grass in C++')} ↗</a></div>`;
    top.append(lab);
    const q=s=>lab.querySelector(s), point=n=>[(n%cols)*24+12,Math.floor(n/cols)*24+12];
    q('.stones').innerHTML=[...walls].map(n=>{const [x,y]=point(n);return '<path transform="translate('+x+' '+y+')" d="M-9 6l3-11 9-2 6 9-7 5z"/>';}).join('');
    let mode=0, pos=start, trace, steps, moving, eating=0, frame, last=0;
    let visible=true;
    let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function plan(goal) {trace=route(pos,goal);steps=0;moving=0;}
    function draw() {
      q('.agent').setAttribute('transform','translate('+point(pos).join(' ')+')');
      q('.explored').innerHTML=trace.visited.slice(0,steps).map(n=>{const [x,y]=point(n);return '<circle cx="'+x+'" cy="'+y+'" r="3"/>';}).join('');
      q('.trail').setAttribute('points',steps>=trace.visited.length?trace.path.map(n=>point(n).join(',')).join(' '):'');
      q('.wolf').style.display=mode===2?'':'none';q('.wolf').setAttribute('transform','translate(354 102)');
      q('.state-track').style.setProperty('--index',mode);
      [...lab.querySelectorAll('.state-track span')].forEach((e,i)=>e.classList.toggle('active',i===mode));
      q('.threat').textContent=mode===2?t('移开狼','Remove wolf'):t('让狼靠近','Bring wolf closer');
      q('.playback').textContent=paused?t('播放','Play'):t('暂停','Pause');
    }
    function tick() {
      if(steps<trace.visited.length)steps=Math.min(steps+2,trace.visited.length);
      else if(moving<trace.path.length-1)pos=trace.path[++moving];
      else if(mode===0){mode=1;eating=0;}
      else if(mode===1&&++eating>=13){mode=2;plan(shelter);}
      else if(mode===2){mode=0;plan(grass);}
      draw();
    }
    function loop(now){if(visible&&!paused&&now-last>190){last=now;tick();}if(!paused)frame=requestAnimationFrame(loop);}
    q('.playback').onclick=()=>{paused=!paused;cancelAnimationFrame(frame);draw();if(!paused)frame=requestAnimationFrame(loop);};
    q('.threat').onclick=()=>{mode=mode===2?0:2;plan(mode===2?shelter:grass);if(paused)steps=trace.visited.length;draw();};
    plan(grass);steps=paused?trace.visited.length:1;draw();if(!paused)frame=requestAnimationFrame(loop);
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;});
    observer.observe(lab);
    stop=()=>{observer.disconnect();cancelAnimationFrame(frame);};
    const lead=document.querySelector('#path .case-lead');
    lead.textContent=t('C++ 里的 findPath 每轮从开放列表选出 f 值最小的节点，检查上下左右四个邻居，每走一格成本加一。若发现代价更低的路线，就更新父节点。抵达目标后，沿父节点回溯，再反转得到行走顺序。图中小点表示已经检查的格子，线是最终路线。','The C++ findPath routine selects the lowest-f node from the open list, checks four neighbours and adds one unit per step. A cheaper route replaces the parent pointer. At the goal it follows those pointers back and reverses the result. Dots in the study mark expanded cells; the line shows the resulting route.');
  }
  window.addEventListener('portfolio-language',mount);
})();
