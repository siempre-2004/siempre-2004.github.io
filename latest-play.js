(() => {
 function render() {
  const top = document.querySelector('.case-top');
  if (!top || document.querySelector('#latest-play')) return;
  const zh = document.documentElement.lang.startsWith('zh');
  const t = (en,cn) => zh ? cn : en;
  const id = document.body.dataset.project;
  const [game,title,summary] = {
    limbo:['vespers','Limbo · Vespers',t('Movement in the courtyard','庭院移动实录')],
    skytiles:['skytiles',t('SkyTiles · Cloud Garden','天空瓦片 · 云上砂庭'),t('Rake the sand, choose a roof and build a house.','耙出砂纹，选一款屋瓦，造一间小屋。')],
    prairie:['duskbell',t('Eco · Duskbell','Eco · 暮归牧场'),t('Shear two sheep and deliver the wool to Willow Market.','给两只羊剪毛，把羊毛送到集市。')]
  }[id];
  const section = document.createElement('section');
  section.id = 'latest-play';
  section.style.cssText='display:block;width:100%;max-width:none;grid-column:1/-1;margin:28px 0 40px;text-align:left;scroll-margin-top:80px';
  const watch=t('Watch gameplay','观看新版实录');
  const path='../games/'+game+'.html';
  const links=id==='limbo'?'':'<div style="display:flex;gap:14px 24px;align-items:center;flex-wrap:wrap;margin:18px 0"><a class="button dark" target="_blank" rel="noopener" href="'+path+'">'+t('Play in browser ↗','在线试玩 ↗')+'</a><a style="text-decoration:underline;text-underline-offset:5px" download="'+game+'.html" href="'+path+'">'+t('Download offline game · HTML ↓','下载离线网页版 · HTML ↓')+'</a></div>';
  section.innerHTML='<div class="eyebrow">'+t('NEW GAME / GAMEPLAY','新版游戏 / 实机录屏')+'</div><h2 style="font-size:clamp(26px,4vw,54px);margin:12px 0">'+title+'</h2><p style="margin:0 0 16px">'+summary+'</p>'+links+'<video controls playsinline preload="metadata" aria-label="'+title+'" style="display:block;width:100%;aspect-ratio:16/9;max-height:76vh;background:#111;border-radius:10px" src="../assets/videos/'+game+'.mp4#t=0.1"></video>';
  if(id==='limbo'){
    const archive=document.querySelector('#demo');
    archive.id='original-footage';
    archive.querySelector('.archive-heading').textContent=t('Original build · Four recordings','初版存档 · 四段录像');
    document.querySelector('.case-next').before(archive);
    const jump=top.querySelector('[href="#demo"]');
    jump.textContent=watch+' ↓';
    const old=document.querySelector('.mn-watch');
    if(old)old.href='#original-footage';
    section.classList.add('wrap');
    section.style.removeProperty('width');
    section.style.removeProperty('max-width');
    section.style.margin='24px auto 48px';
    section.querySelector('video').id='demo';
    top.after(section);
  }else{
    const old=top.querySelector('[href="#footage"]');
    if(old)old.textContent=t('Original map recordings ↓','初版地图录像 ↓');
    top.querySelector('.tags').after(section);
  }
 }
 window.addEventListener('portfolio-language',render);
 render();
})();