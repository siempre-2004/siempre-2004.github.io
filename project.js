'use strict';
(() => {
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const strings = {
    zh: {home:'返回作品首页',works:'全部作品',contact:'联系我',name:'胡哲瀚',brand:'游戏设计 · 开发',overview:'项目概览',contents:'本页内容',zoom:'放大图片',close:'关闭图片',previous:'上一张图片',nextImage:'下一张图片',links:'代码与项目资料',video:'项目演示',watchDemo:'观看演示',videoCount:'段视频',next:'继续看下一个项目',all:'回到全部作品',note:'游戏设计 · 玩法开发 · 技术原型',skip:'跳到项目内容'},
    en: {home:'Back to portfolio',works:'All projects',contact:'Contact',name:'ZHEHAN HU',brand:'DESIGNER & DEVELOPER',overview:'OVERVIEW',contents:'ON THIS PAGE',zoom:'Enlarge image',close:'Close image',previous:'Previous image',nextImage:'Next image',links:'Code & project resources',video:'Project footage',watchDemo:'Watch demo',videoCount:'videos',next:'Explore the next project',all:'Back to all work',note:'GAME DESIGN · GAMEPLAY · TECHNICAL PROTOTYPING',skip:'Skip to project content'}
  };
  function renderVideo(v, lang) {
    const caption=esc(typeof v.caption==='object'?(v.caption[lang]??v.caption.zh??''):(v.caption??''));
    return `<figure class="case-figure"><video controls playsinline preload="none" width="${esc(v.width||1920)}" height="${esc(v.height||1080)}"${v.poster?` poster="../${esc(v.poster)}"`:''} aria-label="${caption}"><source src="../${esc(v.src)}" type="video/mp4">${lang==='zh'?'浏览器暂不支持视频播放。':'Your browser does not support this video.'}${v.captions?`<track kind="captions" src="../${esc(v.captions)}" srclang="${lang}" label="${lang==='zh'?'中文':'English'}" default>`:''}</video><figcaption aria-live="polite">${caption}</figcaption></figure>`;
  }
  function renderProject(p, next, lang='en', videoIndex=0, sectionVideoIndices={}) {
    const ui=strings[lang], t=v => typeof v === 'object' && v !== null ? (v[lang] ?? v.zh ?? '') : (v ?? '');
    const text=v=>esc(t(v));
    const picture=(im, eager=false)=>`<figure class="case-figure"><button class="zoom-image" type="button" data-full-src="../${esc(im.src)}" data-caption="${text(im.caption)}" aria-label="${ui.zoom}: ${text(im.caption)}">${im.composition?window.renderProjectCover(im.composition,'../',t(im.caption)):`<img src="../${esc(im.src)}" alt="${text(im.caption)}" style="object-position:${esc(im.position||'50% 50%')}" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async">`}<span aria-hidden="true">${ui.zoom} ↗</span></button><figcaption>${text(im.caption)}</figcaption></figure>`;
    const featuredVideos=p.videos?.filter(v=>v.featured)??[];
    const featuredVideo=featuredVideos[videoIndex]??featuredVideos[0], otherVideos=p.videos?.filter(v=>!v.featured)??[];
    const video=v=>renderVideo(v,lang);
    const videoGroup=(clips,groupId,selected=0)=>{
      if(!clips?.length)return '';
      const active=clips[selected]??clips[0], playerId=groupId==='featured'?'featured-video':`${groupId}-video`;
      return `<div class="case-video-group ${groupId==='featured'?'':'case-section-footage'} ${clips[0].height>clips[0].width?'is-portrait':''}" data-video-group="${esc(groupId)}"><div class="case-video-player" id="${esc(playerId)}" data-video-player${groupId==='featured'?' data-featured-video':''}>${video(active)}</div>${clips.length>1?`<div class="case-video-tabs" role="group" aria-label="${ui.video}">${clips.map((v,i)=>`<button class="case-video-tab" type="button" data-case-video="${i}" aria-controls="${esc(playerId)}" aria-pressed="${v===active}"><span class="case-video-index" aria-hidden="true">${String(i+1).padStart(2,'0')}</span><span class="case-video-title">${text(v.title||v.caption)}</span><span class="case-video-duration">${esc(v.duration)}</span>${v.summary?`<span class="case-video-summary">${text(v.summary)}</span>`:''}</button>`).join('')}</div>`:''}</div>`;
    };
    const cards=items=>items?.length?`<div class="case-cards">${items.map((c,i)=>`<div class="case-card"><span class="case-card-index">${String(i+1).padStart(2,'0')}</span><h3>${text(c.title)}</h3><p>${text(c.text)}</p></div>`).join('')}</div>`:'';
    function echoesJournal() {
      const local = (zh, en) => lang === 'zh' ? zh : en;
      const {comparisons} = p.sections.find(section => section.id === 'iteration');
      const puzzles = p.sections.find(section => section.id === 'puzzles');
      const work = p.sections.find(section => section.id === 'work');
      const placement = comparisons[0];
      return `<main class="echo-journal">
        <section class="echo-cover" id="overview">
          <div class="echo-cover-copy"><p class="echo-byline">${local('胡哲瀚 · 毕业设计 / Unreal Engine','Zhehan Hu · Graduation project / Unreal Engine')}</p>
          <h1>Echoes <i>of Silence</i></h1>
          <p>${local('房间里有封信，告诉你该开哪个抽屉。做这个谜题时，我们得先想清楚一件事：玩家进门后，会看见这封信吗？','In the pilot, the notes lay on the floor. Later we moved one into a pool of light. You can switch between the two rooms below and see where your eye goes first.')}</p>
          <nav><a href="#iteration">${local('看看改前改后','Compare the rooms')}</a><a href="#demo">${ui.watchDemo} · ${esc(featuredVideo.duration)}</a></nav></div>
        </section>
        <div class="echo-pages">
          <section id="iteration" class="echo-spread"><div><h2>${local('如果把纸条放到灯下呢？','What if we moved the note into the light?')}</h2>
          <p>${local('最早的版本里，几张纸条都散在地上。第一次修改时，我们把其中一张挪到了灯下。切换下面两张图，看看你进门第一眼会看哪里。','Reading the note is only half the puzzle. You still have to find the drawer it points to. In the pilot the clues were scattered on the floor. For the first revision, we changed the placement so that the light could draw the eye.')}</p></div>
          <fieldset class="echo-switch"><legend>${local('对比纸条的位置','Switch game version')}</legend>
          <input type="radio" id="echo-pilot" name="placement" checked><label for="echo-pilot">${local('初版 · 地面','Pilot · Floor')}</label>
          <input type="radio" id="echo-revision" name="placement"><label for="echo-revision">${local('改版 · 灯下','Revision · Lamplight')}</label>
          <div class="echo-plates">${picture(placement.before)}${picture(placement.after)}</div></fieldset></section>
          <section id="puzzles"><h2>${local('从柜子走到留声机','From the cabinet to the gramophone')}</h2>
          <p>${local('先解开滑块锁，再读信，按信里的提示去开抽屉。到了留声机前，就得靠耳朵了：听清声音的长短，再对照摩斯电码表破译密码。','The game opens with a sliding lock. At the cabinet, a location in a letter becomes useful: you have to go back and open the matching drawer. Later, a gramophone plays a signal you can decipher by ear.')}</p>
          <div class="echo-pair echo-objects">${picture(puzzles.images[0])}${picture(puzzles.images[2])}</div>
          <details><summary>${local('看看两道谜题里的纸条','Read the original cabinet and gramophone notes')}</summary>
          ${comparisons.slice(1).map(c => `<h3>${text(c.title)}</h3><div class="echo-pair">${picture(c.before)}${picture(c.after)}</div>`).join('')}${picture(puzzles.images[1])}</details></section>
          <section class="echo-folio-work" id="work"><h2>${local('我怎么改这封信','How does a note lead to a drawer?')}</h2>
          <p>${local('我为游戏写了信件和钢琴配乐，也用蓝图实现了部分交互和谜题。改这封信时，我想保留那段关于留声机的回忆，也想让玩家读完就知道该去哪里找。','I wrote narrative text, built some of the Blueprint interactions and puzzle logic, and composed the piano score. This sequence from my portfolio shows a revision I worked on: after reading a memory, where would the player go next?')}</p>
          <div class="echo-sequence">${[
            ['first-note','原稿','First draft','原稿讲了家里的往事，读完却很难判断该开哪个抽屉。','The original note tells a family story. Which drawer to open is still unclear.'],
            ['revised-note','改稿','Revision','改稿保留了留声机的故事，也写明了抽屉的位置（4,1）。','The revision ties the gramophone memory to a location in the cabinet, (4,1).'],
            ['drawer','回到房间','Back in the room','拿着这条线索回到柜前，就能找到信里说的抽屉。','Back at the cabinet, the player can identify the drawer.']
          ].map(([key,zh,en,cz,ce])=>`<div><h3>${local(zh,en)}</h3>${picture({src:'assets/projects/echoes-folio/'+key+'.jpg',caption:{zh:cz,en:ce}})}</div>`).join('')}</div>
          <details><summary>${local('看看玩家在游戏里会读到什么','View the interaction and in-game note')}</summary><div class="echo-pair">${work.images.map(im=>picture(im)).join('')}</div></details></section>
          <section id="demo"><h2>${local('看看三个房间怎么玩','A walk through the three rooms')}</h2>
          ${videoGroup(featuredVideos,'featured',videoIndex)}
          <div class="project-links"><a href="${esc(p.download.url)}" target="_blank" rel="noopener noreferrer">${text(p.download.label)} ↗</a>${p.links.map(l=>`<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${text(l.label)} ↗</a>`).join('')}</div></section>
          <nav class="echo-end"><a href="../index.html#work">${ui.all}</a><a href="./${esc(next.slug)}.html">${text(next.title)} ↗</a></nav>
        </div></main>`;
    }
    return `<a class="skip" href="#overview">${ui.skip}</a><header class="header wrap case-header"><a class="brand" href="../index.html" aria-label="${ui.home}"><span class="brand-symbol">zh<span>✳</span></span><span class="brand-name">${ui.name}<br><small>${ui.brand}</small></span></a><nav aria-label="${lang==='zh'?'主导航':'Main navigation'}"><a href="../index.html#work">${ui.works}</a><button class="theme-toggle" type="button" data-theme-toggle aria-label="${lang==='zh'?'切换到深色模式':'Switch to dark mode'}" aria-pressed="false"><svg class="theme-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 13.2A8.7 8.7 0 0 1 10.8 3.5a8.7 8.7 0 1 0 9.7 9.7Z"/></svg><svg class="theme-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></svg><span data-theme-label>${lang==='zh'?'深色':'Dark'}</span></button><button class="language" id="case-language" type="button" aria-label="${lang==='zh'?'Switch to English':'切换到中文'}">${lang==='zh'?'EN':'中文'}</button><a class="contact-nav" href="../index.html#contact"><span>${ui.contact}</span><span aria-hidden="true">↗</span></a></nav></header>
    ${p.id === 'echoes' ? echoesJournal() : `<main><div class="case-top wrap"><a class="case-back" href="../index.html#work">← ${ui.home}</a><div class="eyebrow">${text(p.kicker)}</div><h1>${text(p.title)}</h1><p class="case-summary">${text(p.summary)}</p><div class="tags">${p.tags.map(tag=>{const bits=tag.split(' / ');return `<span class="tag">${esc(bits.length===2?bits[lang==='zh'?0:1]:tag)}</span>`;}).join('')}</div>${p.download||featuredVideo?`<div class="case-actions">${p.download?`<a class="button dark" href="${esc(p.download.url)}" target="_blank" rel="noopener noreferrer">${text(p.download.label)} <span aria-hidden="true">↗</span></a>`:''}${featuredVideo?`<a class="${p.download?'text-link':'button dark'}" href="#demo">${p.id==='limbo'?(lang==='zh'?'初版录像':'Original footage'):ui.watchDemo} · ${featuredVideos.length>1?`${featuredVideos.length} ${ui.videoCount}`:esc(featuredVideo.duration)} <span aria-hidden="true">↓</span></a>`:''}</div>`:''}</div>
    ${p.hero||featuredVideo?`<div class="case-hero wrap ${featuredVideo?'case-video-hero':['limbo','echoes','arcade','kingdoms'].includes(p.id)?'case-hero-fitted':''}"${featuredVideo?' id="demo"':''}>${p.id==='limbo'?'<div class="eyebrow">'+(lang==='zh'?'边缘世界 · 初版存档':'LIMBO / ORIGINAL BUILD')+'</div><h2 class="archive-heading">'+(lang==='zh'?'那扇门最早的样子':'Before the album')+'</h2>':''}${featuredVideo?videoGroup(featuredVideos,'featured',videoIndex):picture({src:p.hero,caption:p.heroCaption,composition:p.heroComposition,position:p.heroPosition},true)}</div>`:''}
    <div class="case-layout wrap"><aside class="case-sidebar"><nav aria-label="${ui.contents}"><span class="eyebrow">${ui.contents}</span><a href="#overview">00 · ${ui.overview}</a>${p.sections.map((s,i)=>`<a href="#${esc(s.id)}">${String(i+1).padStart(2,'0')} · ${text(s.title)}</a>`).join('')}</nav></aside>
    <div class="case-content"><section class="case-overview" id="overview"><div class="eyebrow">00 / ${ui.overview}</div><p class="case-intro">${text(p.intro)}</p><dl class="case-facts">${p.facts.map(f=>`<div><dt>${text(f.title)}</dt><dd>${text(f.text)}</dd></div>`).join('')}</dl></section>
    ${p.sections.map((s,i)=>`<section class="case-section" id="${esc(s.id)}"><div class="eyebrow">${String(i+1).padStart(2,'0')} / ${text(p.kicker)}</div><h2>${text(s.title)}</h2>${s.lead?`<p class="case-lead">${text(s.lead)}</p>`:''}${s.flow?`<ol class="case-flow">${t(s.flow).map((v,i)=>`<li><span>${String(i+1).padStart(2,'0')}</span>${esc(v)}</li>`).join('')}</ol>`:''}${cards(s.cards)}${s.videos?.length?videoGroup(s.videos,'section-'+s.id,sectionVideoIndices[s.id]??0):''}${s.images?.length?`<div class="case-gallery ${s.images.length===1?'single':''}">${s.images.map(im=>picture(im)).join('')}</div>`:''}${s.comparisons?.map(c=>`<div class="case-comparison"><h3>${text(c.title)}</h3><p>${text(c.text)}</p><div class="case-gallery">${picture(c.before)}${picture(c.after)}</div></div>`).join('')??''}${s.controls?`<div class="case-table-wrap"><table class="case-controls"><thead><tr><th scope="col">${lang==='zh'?'操作':'Control'}</th><th scope="col">${lang==='zh'?'功能':'Action'}</th></tr></thead><tbody>${s.controls.map(([k,v])=>`<tr><th scope="row"><kbd>${esc(lang==='en'?k.replace(/^(左键|右键) \/ /,''):k)}</kbd></th><td>${text(v)}</td></tr>`).join('')}</tbody></table></div>`:''}${s.code?`<pre class="case-code"><code>${esc(s.code)}</code></pre>`:''}</section>`).join('')}
    ${otherVideos.length?`<section class="case-section"><div class="eyebrow">VIDEO</div><h2>${ui.video}</h2>${otherVideos.map(video).join('')}</section>`:''}
    ${p.links?.length?`<section class="case-resources"><h2>${ui.links}</h2><div class="project-links">${p.links.map(l=>`<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${text(l.label)} ↗</a>`).join('')}</div></section>`:''}</div></div>
    <section class="case-next wrap"><div><div class="eyebrow">${ui.next}</div><a class="case-next-title" href="./${esc(next.slug)}.html">${text(next.title)} <span aria-hidden="true">↗</span></a></div><a class="button dark" href="../index.html#work">${ui.all} <span aria-hidden="true">↗</span></a></section></main>`}
    <footer class="footer wrap"><span>© ${new Date().getFullYear()} 胡哲瀚 · Zhehan Hu</span><span>${ui.note}</span><a href="mailto:huzhehanhuzhehan@gmail.com">Email ↗</a></footer>`;
  }
  window.renderProject=renderProject;
  if(typeof document==='undefined')return;
  const p=window.PROJECT_DETAILS.find(p=>p.id===document.body.dataset.project);
  if(!p)return;
  let lang=document.documentElement.lang.startsWith('zh')?'zh':'en';
  const index=window.PROJECT_DETAILS.indexOf(p),next=window.PROJECT_DETAILS[(index+1)%window.PROJECT_DETAILS.length];
  const app=document.getElementById('case-app'), dialog=document.getElementById('image-dialog'), full=document.getElementById('lightbox-image'), caption=document.getElementById('lightbox-caption');
  let photos=[],photoIndex=0,lastFocus=null,videoIndex=0;
  const sectionVideoIndices={};
  function render(){document.documentElement.lang=lang==='zh'?'zh-CN':'en';document.title=(p.title[lang]??p.title.zh)+' · '+(lang==='zh'?'胡哲瀚的作品集':'Zhehan Hu');app.innerHTML=renderProject(p,next,lang,videoIndex,sectionVideoIndices);photos=[...app.querySelectorAll('[data-full-src]')];document.getElementById('lightbox-close').setAttribute('aria-label',strings[lang].close);document.getElementById('lightbox-prev').setAttribute('aria-label',strings[lang].previous);document.getElementById('lightbox-next').setAttribute('aria-label',strings[lang].nextImage);window.dispatchEvent(new CustomEvent('portfolio-language',{detail:{lang,strings:strings[lang]}}));}
  function showPhoto(i){photoIndex=(i+photos.length)%photos.length;const b=photos[photoIndex];full.src=b.dataset.fullSrc;full.alt=b.dataset.caption;caption.textContent=b.dataset.caption;document.getElementById('lightbox-count').textContent=(photoIndex+1)+' / '+photos.length;}
  app.addEventListener('play',e=>{if(e.target.tagName==='VIDEO')app.querySelectorAll('video').forEach(v=>{if(v!==e.target)v.pause();});},true);
  app.addEventListener('click',e=>{
    const clipButton=e.target.closest('[data-case-video]');
    if(clipButton){
      const group=clipButton.closest('[data-video-group]'),groupId=group.dataset.videoGroup,sectionId=groupId.replace(/^section-/,''),selected=Number(clipButton.dataset.caseVideo);
      const clips=groupId==='featured'?(p.videos?.filter(v=>v.featured)??[]):(p.sections.find(s=>s.id===sectionId)?.videos??[]);
      const current=groupId==='featured'?videoIndex:(sectionVideoIndices[sectionId]??0);
      if(!Number.isInteger(selected)||!clips[selected]||selected===current)return;
      app.querySelectorAll('video').forEach(v=>v.pause());
      group.querySelector('[data-video-player]').innerHTML=renderVideo(clips[selected],lang);
      if(groupId==='featured')videoIndex=selected;else sectionVideoIndices[sectionId]=selected;
      group.querySelectorAll('[data-case-video]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.caseVideo)===selected)));
      return;
    }
    if(e.target.closest('#case-language')){const y=window.scrollY;lang=lang==='zh'?'en':'zh';window.portfolioLanguage?.save(lang);render();window.scrollTo(0,y);document.getElementById('case-language').focus();return;}const b=e.target.closest('[data-full-src]');if(b){lastFocus=b;showPhoto(photos.indexOf(b));dialog.showModal();document.body.classList.add('dialog-open');document.getElementById('lightbox-close').focus();}});
  document.getElementById('lightbox-close').addEventListener('click',()=>dialog.close());document.getElementById('lightbox-prev').addEventListener('click',()=>showPhoto(photoIndex-1));document.getElementById('lightbox-next').addEventListener('click',()=>showPhoto(photoIndex+1));
  dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();showPhoto(photoIndex+1);}if(e.key==='ArrowLeft'){e.preventDefault();showPhoto(photoIndex-1);}});
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
  dialog.addEventListener('close',()=>{document.body.classList.remove('dialog-open');if(lastFocus?.isConnected)lastFocus.focus();});
  render();
  if(location.hash){requestAnimationFrame(()=>document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView());}
})();


