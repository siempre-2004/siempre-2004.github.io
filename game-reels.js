// Chapter controls for the short Echoes of Silence playthrough.
(() => {
  'use strict';
  const films={
    echoes:{
      title:'Echoes of Silence',slug:'echoes-of-silence',stage:'cabinet',tech:'Unreal Engine · Blueprint',repo:'IntraMentem',
      poster:'echoes-floating-letters.jpg',times:[0,6,9.4167],
      cues:[['The corridor','飞信走廊'],['The cabinet','故事柜'],['Gramophone','留声机']],
      action:['Open the drawers','试着开抽屉'],credit:['Team project','团队作品'],
      story:['We watched players walk right past a letter on the floor. We moved it under a lamp. Now the question was which of the sixteen drawers they’d open next.',
        '试玩时，有人径直走过地上的信。我们把信挪到灯下。等玩家读完，我又开始看他们会去拉哪一个抽屉。'],
      role:['I wrote the letters and piano score and built some of the puzzle interactions in Blueprint.',
        '我写了信件和钢琴配乐，也用蓝图做了部分谜题交互。']
    }
  };
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const controllers=new Set(),positions={},choices={};
  let quiet=false;
  const syncAll=()=>controllers.forEach(c=>c.sync());
  document.addEventListener('visibilitychange',syncAll);
  window.addEventListener('portfolio-motion',e=>{quiet=e.detail.paused;syncAll()});
  media.addEventListener('change',()=>{for(const k in choices)delete choices[k];syncAll()});
  const reset=()=>{controllers.forEach(c=>c.dispose());controllers.clear()};
  const filmUI=(id,lang,detail=false)=>{
    const f=films[id],zh=lang==='zh',t=v=>v[zh?1:0],root=detail?'../':'./';
    const url=root+'projects/'+f.slug+'.html?lang='+lang;
    const poster=root+'assets/projects/'+f.poster;
    const label=zh?'实机片段':'Gameplay clips';
    const movie='<video muted playsinline loop preload="none" disablepictureinpicture poster="'+poster+'" data-src="'+root+'assets/reels/'+id+'.mp4" aria-label="'+f.title+' · '+label+'"></video>';
    const control='<button class="reel-toggle" type="button"></button>';
    if(detail)return '<div class="reel-wall" data-reel="'+id+'">'+movie+control+'</div>';
    return '<article class="project reel-story" data-project="'+id+'" data-reel="'+id+'">'+
      '<div class="reel-film"><a class="film-frame" href="'+url+'" aria-label="'+f.title+'">'+movie+'</a>'+
      '<div class="film-strip" role="group" aria-label="'+label+'">'+f.cues.map((c,i)=>'<button class="film-chapter" type="button" data-chapter="'+i+'"><span>'+t(c)+'</span></button>').join('')+control+'</div></div>'+
      '<div class="reel-copy"><div class="reel-kicker">'+f.tech+' &nbsp; / &nbsp; '+t(f.credit)+'</div>'+
      '<h3><a href="'+url+'">Echoes <i>of Silence</i></a></h3>'+
      '<p>'+t(f.story)+'</p><p class="reel-credit">'+t(f.role)+'</p>'+
      '<div class="reel-choices"><a class="play-excerpt" href="'+url+'#'+f.stage+'">'+t(f.action)+' <span>↗</span></a>'+
      '<a href="'+url+'#demo">'+(zh?'完整实机':'Full demo')+'</a>'+
      '<a href="https://github.com/siempre-2004/'+f.repo+'">'+(zh?'蓝图':'Blueprints')+' ↗</a></div></div></article>';
  };
  function wire(el,lang,detail){
    const id=el.dataset.reel,film=films[id],zh=lang==='zh',v=el.querySelector('video'),toggle=el.querySelector('.reel-toggle');
    const tabs=[...el.querySelectorAll('[data-chapter]')];
    let visible=false,disposed=false,waiting=false,seek=positions[id]||0,blocked=false,failed=false;
    v.muted=true;
    const allowed=()=>!disposed&&visible&&!document.hidden&&!quiet&&!blocked&&(choices[id]??(!media.matches&&!navigator.connection?.saveData));
    function mark(at=v.currentTime){
      let i=film.times.findLastIndex(t=>t<=at+.005);
      tabs.forEach((b,n)=>{
        b.setAttribute('aria-pressed',String(n===i));
        const t0=film.times[n],t1=film.times[n+1]||v.duration;
        const pct=(at-t0)/(t1-t0);
        b.style.setProperty('--travel',n===i&&Number.isFinite(pct)?Math.max(0,Math.min(100,100*pct))+'%':'0%');
      });
    }
    function label(){
      const pause=!v.paused;
      toggle.textContent=pause?'Ⅱ':'▶';
      const s=pause?(zh?'暂停片段':'Pause clip'):(zh?'播放片段':'Play clip');
      toggle.setAttribute('aria-label',film.title+' · '+s);toggle.title=s;
    }
    function sync(){
      if(disposed||failed)return;
      if(!allowed()){v.pause();label();return}
      if(!v.hasAttribute('src'))v.src=v.dataset.src;
      if(waiting||!v.paused)return;
      waiting=true;
      v.play().catch(err=>{if(err.name!=='AbortError'&&allowed())blocked=true})
        .finally(()=>{waiting=false;if(!disposed){label();if(!blocked)sync()}});
    }
    function start(t){
      if(quiet){document.getElementById('motion-toggle')?.click();if(quiet)return}
      if(detail)document.querySelectorAll('video[controls]').forEach(m=>m.pause());
      if(t!==undefined){seek=t;mark(t);if(v.readyState)v.currentTime=t}
      choices[id]=true;blocked=false;visible=true;sync();
    }
    v.onloadedmetadata=()=>{if(seek)v.currentTime=seek;mark(seek)};
    v.ontimeupdate=()=>mark();v.onplay=label;v.onpause=label;
    v.onerror=()=>{
      failed=true;
      el.classList.add('film-fallback');toggle.hidden=true;
      const strip=el.querySelector('.film-strip');
      if(strip)strip.innerHTML='<a href="./projects/'+film.slug+'.html?lang='+lang+'#demo">'+(zh?'观看完整演示':'Watch full gameplay')+' ↗</a>';
    };
    toggle.onclick=()=>{if(v.paused)start();else{choices[id]=false;sync()}};
    tabs.forEach((b,i)=>b.onclick=()=>start(film.times[i]));
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting&&entry.intersectionRatio>=.18;sync()},{threshold:[0,.18]});
    const stopOnLongVideo=e=>{if(e.target.matches?.('video[controls]')){choices[id]=false;sync()}};
    if(detail)document.addEventListener('play',stopOnLongVideo,true);
    const ctl={sync,dispose(){
      disposed=true;observer.disconnect();document.removeEventListener('play',stopOnLongVideo,true);
      positions[id]=v.currentTime||0;v.onerror=null;v.pause();v.removeAttribute('src');v.load()
    }};
    controllers.add(ctl);label();mark(seek);observer.observe(v);
  }
  const home=(root,lang,filter)=>{
    const note=root.querySelector('.vespers-note');
    const lab=document.getElementById('game-lab');
    lab.classList.toggle('lab-filtered',filter==='games');
    root.hidden=filter==='systems';
    if(note)note.querySelectorAll('.vespers-photo, h3 a').forEach(a=>a.href='./projects/limbo.html?lang='+lang);
    if(!root.hidden&&root.dataset.reelLang===lang&&root.querySelector('[data-reel]'))return;
    reset();
    root.querySelectorAll('[data-reel],.reel-initial').forEach(el=>el.remove());
    if(root.hidden)return;
    root.dataset.reelLang=lang;
    root.insertAdjacentHTML('afterbegin',filmUI('echoes',lang));
    root.querySelectorAll('[data-reel]').forEach(el=>wire(el,lang,false));
  };
  window.GameReels={home};
  const id=document.body.dataset.project;
  if(!films[id]){
    document.querySelector('.open-lab')?.addEventListener('click',()=>{
      if(document.querySelector('.lab-filtered'))document.querySelector('[data-filter=all]').click()
    });
    document.querySelector('.hero-actions [href="#work"]')?.addEventListener('click',()=>{
      if(document.getElementById('featured-games')?.hidden)document.querySelector('[data-filter=all]').click()
    });
    return;
  }
  window.addEventListener('portfolio-language',e=>{
    reset();
    const {lang}=e.detail,hero=document.querySelector('.echo-cover,.case-top'),f=films[id];
    hero.insertAdjacentHTML('afterbegin',filmUI(id,lang,true));
    wire(hero.querySelector('[data-reel]'),lang,true);
    const link=document.createElement('a');
    link.className='play-excerpt';link.href='#'+f.stage;link.textContent=f.action[lang==='zh'?1:0]+' ↓';
    hero.querySelector('nav,.case-actions').prepend(link);
  });
})();
