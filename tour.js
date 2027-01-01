(() => {
 function render() {
  const top = document.querySelector('.case-top');
  if (!top || document.querySelector('#latest-play, #original-footage')) return;
  const zh = document.documentElement.lang.startsWith('zh');
  const t = (en,cn) => zh ? cn : en;
  const id = document.body.dataset.project;
  const [game,title,summary] = {
    limbo:['vespers','Limbo · Vespers',t('I remember the bridge by the gaps between its pillars. In the market I remember the pauses, waiting for a wall to move. These are the four ways back to Jakob’s memories, followed by the climb through the golden gate.','走过石柱，记得最清楚的是脚下那段空当。进了迷宫，反倒记住了站在墙边等路让开的那几秒。四段回忆可以按任意顺序找回。等画上的四盏灯都亮了，就能穿过金门，沿石阶上山。')],
    skytiles:['skytiles',t('SkyTiles · Cloud Garden','天空瓦片 · 云上砂庭'),t('The largest map in the original SkyTiles held a million tiles. Here I can see the whole garden at once, and I still spend ages deciding where a lamp should go. I like it just to the right of the house. Come dusk, the two pools of light almost touch.','最早做 SkyTiles 时，我琢磨的是，上百万块瓦片，屏幕里究竟要画多少块？后来把地图收进一方小院，倒为一盏石灯摆哪儿犯了难。挪到屋子右边，等天一黑，两团灯光刚好挨在一起。')],
    prairie:['duskbell',t('Eco · Duskbell','Eco · 暮归牧场'),t('In the prairie simulation I used to follow a sheep across the screen, waiting to see when it would notice the wolf. In Duskbell I catch myself counting the flock on the way home. There’s still one out by the fence.','做草原模拟时，我总盯着一只羊，看它什么时候才会发现狼。到了《暮归牧场》，天一黑，我就忍不住把羊群数一遍。怎么还少一只？原来还在篱笆边上。')]
  }[id];
  const section = document.createElement('section');
  section.id = 'latest-play';
  section.style.cssText='display:block;width:100%;max-width:none;grid-column:1/-1;margin:28px 0 40px;text-align:left;scroll-margin-top:80px';
  const watch=t('Watch gameplay','观看新版实录');
  const path='../games/'+game+'.html';
  const links=id==='limbo'?'':'<div style="display:flex;gap:14px 24px;align-items:center;flex-wrap:wrap;margin:18px 0"><a class="button dark" target="_blank" rel="noopener" href="'+path+'">'+t('Play in browser ↗','在线试玩 ↗')+'</a><a style="text-decoration:underline;text-underline-offset:5px" download="'+game+'.html" href="'+path+'">'+t('Download offline game · HTML ↓','下载离线网页版 · HTML ↓')+'</a></div>';
  section.innerHTML='<div class="eyebrow">'+t('GAMEPLAY','新版游戏 / 实机录屏')+'</div><h2 style="font-size:clamp(26px,4vw,54px);margin:12px 0">'+title+'</h2><p style="max-width:68ch;line-height:1.8;margin:0 0 16px">'+summary+'</p>'+links+'<video controls playsinline preload="metadata" aria-label="'+title+'" style="display:block;width:100%;aspect-ratio:16/9;max-height:76vh;background:#111;border-radius:10px" src="../assets/videos/'+(id==='skytiles'?'skytiles-garden':id==='limbo'?'vespers-path2':game)+'.mp4#t=0.1"></video>';
  if(id==='limbo'){
    const archive=document.querySelector('#demo');
    archive.id='original-footage';
    archive.querySelector('.archive-heading').textContent=t('Original build · Four recordings','初版存档 · 四段录像');
    document.querySelector('.case-next').before(archive);
    const jump=top.querySelector('[href="#demo"]');
    jump.textContent=t('Watch all five routes ↓','看五段通关录像 ↓');
    const old=document.querySelector('.mn-watch');
    if(old)old.href='#original-footage';
    section.classList.add('wrap');
    section.style.removeProperty('width');
    section.style.removeProperty('max-width');
    section.style.margin='24px auto 48px';
    const video=section.querySelector('video');
    section.id='demo';
    const nav=document.createElement('div');
    nav.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin:18px 0';
    nav.setAttribute('role','group');
    nav.setAttribute('aria-label',t('Choose a recording','选择录像'));
    const clips=[
     ['path2','Across the bridge','桥的那一头','0:30'],
     ['path0','The shutter clicked','快门响了','0:26'],
     ['path3','A piece of candy','一颗糖','0:23'],
     ['market','A voice in the crowd','迷路的人','0:56'],
     ['road','The last climb','金门之后','0:12']
    ];
    const note=document.createElement('p');
    note.style.cssText='font-size:14px;line-height:1.65;margin-top:12px;max-width:80ch';
    note.textContent=t('Silent recordings of automated in-engine playthroughs. Each run starts at the route entrance. The three platform routes use the game’s assisted jumps. The climb starts with the gate unlocked.','以下为游戏内自动通关录屏，无声。每段从关卡入口开始。三条跳台路线使用了游戏自带的「牵手跳」，登山段从金门开启后开始。');
    video.before(nav);video.after(note);
    function select(index,play){
      const [key,en,cn]=clips[index];
      video.src='../assets/videos/vespers-'+key+'.mp4#t=0.1';
      video.setAttribute('aria-label',t(en,cn));
      Array.from(nav.children).forEach((b,i)=>{
        b.setAttribute('aria-pressed',String(i===index));
        b.style.background=i===index?'#eed6a2':'transparent';
        b.style.color=i===index?'#221a13':'inherit';
      });
      if(play)video.play().catch(()=>{});
      video.onended=()=>{if(index+1<clips.length)select(index+1,true)};
    }
    clips.forEach(([key,en,cn,duration],index)=>{
     const b=document.createElement('button');b.type='button';
     b.style.cssText='font:inherit;font-size:15px;cursor:pointer;border:1px solid #ab95758c;border-radius:6px;padding:12px 15px';
     b.textContent='0'+(index+1)+'  '+t(en,cn)+'  ·  '+duration;
     b.onclick=()=>select(index,true);
     nav.append(b);
    });
    select(0,false);
    top.after(section);
  }else{
    const old=top.querySelector('[href="#footage"]');
    if(old)old.textContent=t('Original map recordings ↓','初版地图录像 ↓');
    section.className='wrap';
    section.style.removeProperty('width');
    section.style.removeProperty('max-width');
    section.style.margin='60px auto';
    document.querySelector('.case-next').before(section);
    const jump=document.createElement('a');
    jump.className='text-link';
    jump.href='#latest-play';
    jump.textContent=t('Play the new version','新版试玩')+' · '+title+' ↓';
    top.querySelector('.tags').after(jump);
    if(id==='skytiles'){
     const video=section.querySelector('video');
     const list=document.createElement('div');
     list.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:12px 24px;margin-top:18px';
     section.append(list);
     for(const [sec,en,cn] of [
       [0,'Start with Sand. Each click brings up a different pattern.','点「砂纹」换底纹，一共四种。'],
       [7,'Choose Rake and drag across the sand. Draw a second curve beside the first.','选「耙砂」，按住鼠标划一道弧线，再沿着它耙出第二道。'],
       [21,'Choose House, pick the red roof and click an open patch of sand.','点「完成」，再选「盖屋」。挑好红瓦，在空地上点一下。'],
       [31,'With the house selected, press + to make it a little bigger.','趁小屋还选着，点一下「＋」，让它大一点。'],
       [37,'Open Add, choose the stone lantern and set it beside the house.','点「添景」，挑一盏石灯，放在屋旁。'],
       [49,'Try Undo and Redo, then switch to moonlight. View hides the tools.','试试撤销和重做。切到月色，再点「静观」收起工具栏。']
     ]){
       const btn=document.createElement('button');
       btn.type='button';
       btn.style.cssText='text-align:left;cursor:pointer;font:inherit;font-size:15px;line-height:1.6;color:inherit;background:none;border:0;border-top:1px solid currentColor;padding:12px 0';
       btn.textContent='0:'+String(sec).padStart(2,'0')+'  ·  '+t(en,cn);
       btn.onclick=()=>{video.currentTime=sec;video.play().catch(()=>{});video.scrollIntoView({block:'center'})};
       list.append(btn);
     }
    }
  }
 }
 window.addEventListener('portfolio-language',render);
 render();
})();