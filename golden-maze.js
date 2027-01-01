// Wall segments traced from the in-game map at 01:14 in the third Limbo recording.
// The original game distributes the dolls across several spaces. This short route combines them.
(() => {
  'use strict';
  const walls=[
    [0,0,890,0],[0,0,0,280],[0,280,890,280],[890,57,890,247],
    [0,63,110,63],[110,63,110,22],[192,0,192,41],[153,63,261,63],[261,63,261,25],[153,63,153,123],
    [91,93,91,147],[91,147,355,147],[212,118,301,118],[301,147,301,95],[301,95,389,95],[389,95,389,125],
    [0,177,91,177],[175,147,175,250],[85,224,175,224],[204,191,293,191],[250,191,250,280],
    [311,6,311,61],[311,0,311,6],[373,0,373,58],[352,147,352,237],[352,224,619,224],
    [446,0,446,166],[446,196,446,224],[441,63,706,63],[637,0,637,42],[706,41,706,96],
    [536,162,536,217],[536,165,614,165],[619,147,619,252],[619,147,890,147],
    [653,118,744,118],[744,95,744,147],[744,95,829,95],[829,95,829,125],
    [756,0,756,54],[815,0,815,58],[660,191,750,191],[691,191,691,236],[789,147,789,236]
  ];
  const goals=[[47,31],[119,109],[399,198],[661,168]],home=[867,26],gate=[867,262];
  const W=179,H=57,idx=([x,y])=>Math.round(y/5)*W+Math.round(x/5),xy=k=>[5*(k%W),5*Math.floor(k/W)];
  const free=Uint8Array.from({length:W*H},(_,i)=>{
    const [x,y]=xy(i);
    return x>=10&&x<=880&&y>=10&&y<=270&&!walls.some(([a,b,c,d])=>
      x>Math.min(a,c)-8&&x<Math.max(a,c)+8&&y>Math.min(b,d)-8&&y<Math.max(b,d)+8)
  });
  function nearest(x,y){
    let d=Infinity,k=-1;
    for(let i=0;i<free.length;i++)if(free[i]){
      const [a,b]=xy(i),s=(x-a)**2+(y-b)**2;
      if(s<d){d=s;k=i}
    }
    return k
  }
  function route(start,end){
    if(!free[start]||!free[end])return [];
    const prev=new Int32Array(free.length).fill(-1),queue=[start];prev[start]=start;
    for(let n=0;n<queue.length;n++){
      const p=queue[n];if(p===end)break;
      for(const k of [p+1,p-1,p+W,p-W])if(free[k]&&prev[k]===-1){prev[k]=p;queue.push(k)}
    }
    if(prev[end]<0)return [];
    const result=[];
    for(let i=end;i!==start;i=prev[i])result.push(i);
    result.push(start);return result.reverse()
  }
  const dolls=goals.map(p=>nearest(...p)),start=nearest(...home),exit=nearest(...gate);
  if(typeof module!=='undefined'&&module.exports){module.exports={route,dolls,free,start,exit,xy};return}
  let current=start,found=new Set(),won=false,trail=[],dispose=()=>{},page=-1;
  // The same four album pages and tile order as the Unity build of Vespers.
  const memories=[
    {title:['The shutter clicked','快门响了'],
      then:['For our portrait, Father laid a hand on my shoulder. The instant the shutter clicked, he let go.','拍全家福时，父亲把手放在我肩上。快门一响，他就松开了。'],
      now:['Today, the photographer asked me to hold my son. I looked down. My hands were full of ledgers.','今天，摄影师让我抱抱孩子。我这才发现，手里还攥着账本。']},
    {title:['A voice in the crowd','迷路的人'],
      then:['I lost my way at the market. I called and called. Father was counting coins in the shop.','小时候在集市走丢，我一声声喊爸爸。父亲在铺子里数钱，没听见。'],
      now:['Years later, my boy called for me at the station. I was halfway through a sale.','后来，在车站，孩子也这样喊过我。我正忙着谈一笔生意。']},
    {title:['Across the bridge','桥的那一头'],
      then:['I was afraid of the river below. From the far bank Father called, “You can cross on your own.”','我怕脚下的河水。父亲站在桥那头说，“你自己走过来。”'],
      now:["Yesterday, my boy reached for me on the stairs. I opened my mouth. Out came my father's voice.",'昨天，孩子站在台阶上，朝我伸出手。我一开口，竟是父亲的声音。']},
    {title:['A piece of candy','一颗糖'],
      then:['Father left a sweet on my pillow when he came in late. I pretended to sleep, hoping he would stay.','父亲每次晚归，都在我枕边放一颗糖。我常常装睡，盼他多坐一会儿。'],
      now:['Last night my boy set my gift aside and moved over, leaving room for me on the bed.','昨晚，孩子把我带回的糖放到一边，往床里挪了挪，给我腾出一个位置。']}
  ];
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const path=walls.map(([a,b,c,d])=>'M'+a+' '+b+'L'+c+' '+d).join('');
  const line=steps=>steps.length?'M'+steps.map(i=>xy(i).join(' ')).join('L'):'';
  const icon=`<g id="mn-doll">
    <path d="M-8 -6Q-15 -22 0 -23Q15 -22 8 -6C13 3 19 22 0 22S-13 3 -8 -6Z" fill="url(#mn-red)" stroke="#ffe6a0" stroke-width="1.4"/>
    <circle cy="-12" r="8" fill="#ffe6b2"/><path d="M-8 -12Q-1 -14 2 -19L8 -12Q6 -21 0 -20Q-8 -20 -8 -12" fill="#462217"/>
    <path d="M-4 -11h1M3 -11h1" stroke="#391511" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M-9 -5Q0 3 9 -5M0 2V17M-6 5L0 10 6 5M-5 12L0 16 5 12" fill="none" stroke="#ffd798" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M-9 18Q0 20 9 18" fill="none" stroke="#ffb463" stroke-width="1.6"/>
  </g>`;
  function artwork(zh){
    let seed=37;
    const random=()=>((seed=(seed*16807)%2147483647)/2147483647);
    const dust=Array.from({length:325},()=>'<circle cx="'+Math.round(random()*900)+'" cy="'+Math.round(random()*286)+'" r="'+(.34+random()*1.18).toFixed(1)+'" fill="#fff0b6" opacity="'+(.12+random()*.63).toFixed(2)+'"/>').join('');
    return `<svg class="mn-world" viewBox="-26 -32 1056 344" role="group" aria-label="${zh?'金色迷宫鸟瞰图':'Golden maze, seen from above'}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="mn-bronze" cx=".4" cy=".44" r=".66"><stop stop-color="#997235"/><stop offset=".67" stop-color="#523b21"/><stop offset="1" stop-color="#281e17"/></radialGradient>
      <linearGradient id="mn-red"><stop stop-color="#630c0d"/><stop offset=".52" stop-color="#f43b25"/><stop offset="1" stop-color="#850e15"/></linearGradient>
      <linearGradient id="mn-trim" x2="0" y2="1"><stop stop-color="#ffe7a4"/><stop offset=".33" stop-color="#c58036"/><stop offset="1" stop-color="#81431e"/></linearGradient>
      <radialGradient id="mn-fire"><stop stop-color="#fffacb"/><stop offset=".23" stop-color="#ffc052" stop-opacity=".88"/><stop offset="1" stop-color="#f5932e" stop-opacity="0"/></radialGradient>
      <radialGradient id="mn-scarlet"><stop stop-color="#ff270a"/><stop offset=".5" stop-color="#fa4528" stop-opacity=".46"/><stop offset="1" stop-color="#e3291a" stop-opacity="0"/></radialGradient>
      <pattern id="mn-paving" width="41" height="24" patternUnits="userSpaceOnUse"><path d="M0 0H41M0 12H41M0 0V12M20 12V24" stroke="#171d1c" stroke-width=".85" opacity=".46"/><path d="M0 13H41M0 1H41" stroke="#ffc46f" stroke-width=".6" opacity=".33"/></pattern>
      <path id="mn-walls" d="${path}" fill="none" stroke-linejoin="round"/>
      ${icon}
    </defs>
    <g class="mn-board">
    <rect x="-8" y="-8" width="906" height="302" rx="6" fill="#161210"/>
    <rect width="890" height="280" fill="url(#mn-bronze)"/><rect width="890" height="280" fill="url(#mn-paving)"/>
    <path d="M813 0L161 280H-5L599 0ZM860 0L210 280H190L841 0Z" fill="#ffde84" opacity=".075"/>
    <g>${dust}</g><g stroke-linecap="square">
      <use href="#mn-walls" stroke="#221510" stroke-width="14" opacity=".49" y="6" x="4"/>
      <use href="#mn-walls" stroke="#271514" stroke-width="11" y="4"/>
      <use href="#mn-walls" stroke="url(#mn-trim)" stroke-width="10" y="-3"/>
      <use href="#mn-walls" stroke="#212326" stroke-width="8" y="-3"/>
      <use href="#mn-walls" stroke="#454032" stroke-width="4" y="-4"/>
      <use href="#mn-walls" stroke="#ffe4ac" stroke-width=".7" y="-7" opacity=".85"/>
    </g>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path class="mn-history" stroke="#ffd585" stroke-opacity=".57" stroke-width="2.4" stroke-dasharray="1 5"/><path class="mn-way" stroke="#feecb5" stroke-width="2.5"/></g>
    <g class="mn-gate" tabindex="0" role="button" aria-label="${zh?'前往出口':'Go to the exit'}">
      <path d="M865 263H965V237" fill="none" stroke="#ffdc8e" stroke-dasharray="4 5" stroke-width="2"/>
      <path d="M918 237V99A48 48 0 0 1 1014 99V237Z" fill="#181711" stroke="#836130" stroke-width="6"/>
      <path class="mn-door" d="M924 233V101A42 42 0 0 1 1008 101V233Z" fill="#36261c" stroke="#c99550" stroke-width="1.5"/>
      <path d="M966 60V232M929 194H1003M929 114H1003" stroke="#140e0a" stroke-width="3"/>
      <g fill="url(#mn-fire)" class="mn-halo"><circle cx="966" cy="151" r="88"/></g>
      ${[[966,99],[944,149],[988,149],[966,199]].map(([x,y],i)=>'<g transform="translate('+x+' '+y+')" class="mn-slot" data-slot="'+i+'"><circle r="16" fill="#140d08" stroke="#9b763d"/><use href="#mn-doll" transform="scale(.77)"/></g>').join('')}
      <path d="M918 238H1013M911 246H1020M905 254H1026" stroke="#987347" stroke-width="3"/>
    </g>
    ${dolls.map((k,i)=>{const [x,y]=xy(k);return '<g class="mn-target" role="button" tabindex="0" data-goal="'+i+'" aria-label="'+(zh?'前往套娃 ':'Go to doll ')+(i+1)+'" transform="translate('+x+' '+y+')"><circle r="38" fill="url(#mn-scarlet)"/><g class="mn-hover"><use href="#mn-doll"/></g></g>'}).join('')}
    <g class="mn-player" pointer-events="none"><circle r="34" fill="url(#mn-fire)"/><circle r="10" fill="#fffdc2" stroke="#ffc65b" stroke-width="2"/><circle r="4" fill="white"/></g>
    </g></svg>`
  }
  window.addEventListener('portfolio-language',({detail:{lang}})=>{
    dispose();
    const hero=document.querySelector('body[data-project=limbo] .case-top');
    if(!hero)return;
    const zh=lang==='zh',t=(en,cn)=>zh?cn:en;
    const section=document.createElement('section');section.className='narrative-play maze-play';section.id='maze';
    section.setAttribute('aria-labelledby','maze-title');
    section.innerHTML=`<div class="story-head"><span>${t('Original maze   /   Vespers album   /   Web adaptation','初版迷宫   /   晚祷相册   /   网页改编')}</span><button type="button" class="restart">${t('Start over','重新开始')} ↺</button></div>
      <div class="maze-row"><h2 id="maze-title">${t("Jakob's family album",'雅各布的家庭相册')}</h2><a class="mn-progress" href="#memory"><span class="mn-count" role="status"></span> <span class="mn-jump">${t('Album ↓','翻相册 ↓')}</span></a></div>
      <p class="play-instruction">${t('Pick a red doll to open a memory below. You can also steer with the arrow keys. Bring all four to the gate.','点一个红套娃，下面的相册就会翻开一段回忆。也可以用方向键走。集齐四个，再去门前。')}</p>
      <div class="mn-table" tabindex="0" role="group" aria-label="${t('Maze. Arrow keys move the light.','迷宫，用方向键移动光点。')}">${artwork(zh)}</div>
      <div class="mn-album" id="memory">
        <div class="mn-photo" aria-hidden="true"></div>
        <div class="mn-page"><div class="mn-index">${t('Vespers   /   Family album','晚祷   /   家庭相册')}</div>
          <div aria-live="polite" aria-atomic="true"><h3></h3><p class="mn-then"></p><p class="mn-now"></p></div>
          <div class="mn-tabs" role="group" aria-label="${t('Read a found memory again','重读已找回的记忆')}">${memories.map((_,i)=>'<button type="button">0'+(i+1)+'</button>').join('')}<a href="#maze">${t('Maze ↑','迷宫 ↑')}</a></div>
        </div>
      </div>
      <div class="story-after"><p>${t('I traced this maze from our original third level and brought all four dolls here. The memories are from Vespers. In the Windows build, you pick your own route from the fountain.','我沿着初版第三关的墙线画了这张地图，把四个套娃放到了一起。相册里的故事来自《晚祷》。在 Windows 版里，你可以从喷泉出发，自己选路。')}</p><a href="#demo" class="mn-watch"></a></div>`;
    hero.after(section);
    const link=document.createElement('a');
    link.href='#maze';link.className='text-link';link.textContent=t('Play the maze ↓','试玩迷宫 ↓');
    hero.querySelector('[href="#demo"]').before(link);
    const q=s=>section.querySelector(s),svg=q('.mn-world'),board=q('.mn-board'),table=q('.mn-table');
    const narrow=matchMedia('(max-width:600px)');
    function layout(){
      svg.setAttribute('viewBox',narrow.matches?'-32 -26 456 1056':'-26 -32 1056 344');
      board.setAttribute('transform',narrow.matches?'translate(392 0) scale(1.4 1) rotate(90)':'translate(0 0)');
      table.classList.toggle('mn-portrait',narrow.matches)
    }
    layout();narrow.addEventListener('change',layout);
    const targets=[...section.querySelectorAll('.mn-target')];
    const hud=q('.mn-count'),heroLight=q('.mn-player');
    const pages=[...section.querySelectorAll('.mn-tabs button')];
    function readPage(i){
      page=i;
      const m=memories[i];
      q('.mn-photo').style.backgroundPosition=['0% 0%','50% 0%','100% 0%','0% 100%'][i]||'0% 0%';
      q('.mn-page h3').textContent=m?t(...m.title):t("When I'm done",'等我忙完');
      q('.mn-then').textContent=m?t(...m.then):t('As a boy I begged him to stay. “When I’m done,” he’d say.','小时候我总求他陪我一会儿。他总说“等我忙完”。');
      q('.mn-now').textContent=m?t(...m.now):t('Tonight my son brought me his doll. I heard myself say those same words before I even looked up.','今晚，儿子又抱着套娃来找我。我脱口而出那四个字，才从账本里抬起头。');
      pages.forEach((btn,k)=>{
        btn.disabled=!found.has(k);
        btn.setAttribute('aria-label',btn.disabled?t('Memory '+(k+1)+' missing','还没找到第'+(k+1)+'段记忆'):t(...memories[k].title));
        btn.setAttribute('aria-pressed',String(k===i));
      });
    }
    pages.forEach((btn,i)=>btn.onclick=()=>readPage(i));
    function collect(i){if(!found.has(i)){found.add(i);readPage(i);display()}}
    readPage(page);
    let raf=0;
    const stop=()=>{cancelAnimationFrame(raf);raf=0};
    dispose=()=>{stop();narrow.removeEventListener('change',layout)};
    function display(){
      targets.forEach((node,i)=>{
        node.style.display=found.has(i)?'none':'';
        q('[data-slot="'+i+'"]').classList.toggle('mn-set',found.has(i))
      });
      const ready=found.size===4;
      q('.mn-gate').classList.toggle('mn-ready',ready);
      table.classList.toggle('mn-win',won);
      hud.textContent=won?t('Gate open','大门已开'):found.size+' / 4'+(ready?t('   ·   Head to the gate','　·　去出口'):t('   collected','　已找到'));
      q('.mn-watch').textContent=won?t('Original ending ↓','看初版结尾 ↓'):t('Original level three ↓','看初版第三关 ↓')
    }
    function place(k){
      current=k;
      const i=dolls.indexOf(k);
      if(i>=0)collect(i);
      if(k===exit&&found.size===4&&!won){won=true;display()}
      const [x,y]=xy(k);heroLight.setAttribute('transform','translate('+x+' '+y+')')
    }
    function go(k){
      if(won)return;
      stop();const path=route(current,k);
      if(!path.length)return;
      let prev=0,ts;
      const finish=()=>{
        for(;prev<path.length;prev++)place(path[prev]);
        trail=trail.concat(path.slice(recorded)).slice(-1600);
        q('.mn-history').setAttribute('d',line(trail));q('.mn-way').setAttribute('d','');
      };
      let recorded=0;
      if(still.matches||path.length<5){finish();return}
      const draw=now=>{
        ts??=now;const i=Math.floor((now-ts)*Math.max(.074,path.length/2100));
        if(i>=path.length-1){finish();return}
        while(prev<=i){trail.push(path[prev]);place(path[prev++])}
        recorded=prev;
        q('.mn-way').setAttribute('d',line(path.slice(0,prev)));
        raf=requestAnimationFrame(draw)
      };
      raf=requestAnimationFrame(draw)
    }
    q('.restart').onclick=()=>{
      stop();found.clear();readPage(-1);won=false;trail=[];place(start);display();
      q('.mn-history').setAttribute('d','');q('.mn-way').setAttribute('d','')
    };
    q('.mn-watch').onclick=()=>document.querySelector('#original-footage [data-case-video="'+(won?3:2)+'"]')?.click();
    const aim=(el)=>{
      if(el.closest('.mn-gate')){go(exit);return true}
      const doll=el.closest('[data-goal]');
      if(doll){go(dolls[Number(doll.dataset.goal)]);return true}
      return false
    };
    table.onclick=e=>{
      table.focus({preventScroll:true});if(aim(e.target))return;
      const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
      const {x,y}=p.matrixTransform(board.getScreenCTM().inverse());
      go(nearest(x,y))
    };
    table.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!aim(e.target))go(dolls.find((_,i)=>!found.has(i))??exit);return}
      const ds=narrow.matches?[W,-W,-1,1]:[-1,1,-W,W];
      const dir=ds[['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].indexOf(e.key)];
      if(!dir||won)return;e.preventDefault();e.stopPropagation();stop();
      q('.mn-way').setAttribute('d','');trail=trail.slice(-1600);
      for(let i=0;i<3;i++){
        if(!free[current+dir])break;
        trail.push(current);place(current+dir)
      }
      if(Math.hypot(xy(current)[0]-865,xy(current)[1]-260)<16&&found.size===4)place(exit);
      dolls.forEach((k,i)=>{if(!found.has(i)&&Math.hypot(xy(current)[0]-xy(k)[0],xy(current)[1]-xy(k)[1])<14)collect(i)});
      q('.mn-history').setAttribute('d',line(trail.slice(-1600)))
    };
    place(current);display();q('.mn-history').setAttribute('d',line(trail))
  })
})();
