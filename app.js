'use strict';
(() => {
  const data=window.PORTFOLIO;
  let lang='zh',filter='all';
  try{if(localStorage.getItem('zh-portfolio-language')==='en')lang='en';}catch{}
  const $=s=>document.querySelector(s);
  const tr=k=>data.translations[lang][k]||k;
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const tagNames={'Team project':'团队项目','Level design':'关卡设计','Camera systems':'相机系统','Board game':'桌游','Game systems':'游戏系统','Cooperation':'合作机制','Geometry':'几何处理'};
  const tags=p=>p.tags.map(s=>`<span class="tag">${escape(lang==='zh'?(tagNames[s]||s):s)}</span>`).join('');
  function meshArt(){
    function project(x,y,lift=1) {
      const z=lift*Math.exp(-2.8*(x-.15)**2-1.45*y*y);
      return [300+122*x+67*y,210-23*x+45*y-107*z].map(v=>v.toFixed(1)).join(',');
    }
    function section(at,across,lift=1){
      const pts=[];
      for(let j=0;j<=44;j++){
        const u=-1.4+j*2.8/44;
        pts.push(across?project(u,at,lift):project(at,u,lift));
      }
      return 'M'+pts.join(' L');
    }
    const net=[],trace=[],base=[];
    for(let i=0;i<=26;i++){
      const v=-1.4+i*2.8/26;
      net.push(section(v,true),section(v,false));
      if(i%3===0)trace.push('<path pathLength="100" d="'+section(v,true)+'"/>');
      if(i%4===0)base.push(section(v,true,0),section(v,false,0));
    }
    const crest=project(.15,0),origin=project(.15,0,0);
    const [cx,cy]=crest.split(',');
    return `<svg viewBox="0 0 600 360" class="surface-plot" aria-hidden="true" fill="none">
      <path class="surface-base" d="${base.join(' ')}"/>
      <path class="surface-net" d="${net.join(' ')}"/>
      <g class="surface-sweep">${trace.join('')}</g>
      <path class="surface-depth" d="M${origin} L${crest}"/>
      <path class="surface-ridge" d="${section(0,true)}"/>
      <circle class="surface-ring" cx="${cx}" cy="${cy}" r="10"/>
      <circle class="surface-point" cx="${cx}" cy="${cy}" r="3.4"/>
    </svg>`;
  }
  function coverSignal(id){
    if(id==='prairie')return `<svg class="live-cover eco-cover" viewBox="0 0 640 360" aria-hidden="true">
      <defs><pattern id="eco-cells" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#9fc496" opacity=".16"/><circle cx="1" cy="1" r="1" fill="#93b38b"/></pattern>
      <g id="eco-grass" stroke="#a1b66c" stroke-width="2" fill="none"><path d="M0 0l-6 -9m7 9 1 -16m1 15 8 -12"/></g>
      <g id="eco-sheep"><path fill="#282d2a" d="M-13 5h5v10h-5zm17 0h5v10H4z"/><path fill="currentColor" d="M-18 -5h4v-5h6v-3H4v3h7v4h4V5h-4v4H-9V7h-8Z"/><path fill="#393739" d="M12 -6h9v4h4v7h-8v-2h-7z"/><path fill="#f9ddb1" d="M18 -4h2v2h-2z"/></g></defs>
      <rect width="640" height="360" fill="#182821"/><rect y="104" width="640" height="256" fill="url(#eco-cells)"/>
      <g fill="none" stroke="#708966" opacity=".46"><path d="M-20 281Q64 180 125 223T263 206T410 187T674 120M-20 294Q64 193 125 236T263 219T410 200T674 133M-20 307Q64 206 125 249T263 232T410 213T674 146"/></g>
      <text x="29" y="48" class="scene-title">Wolf–Sheep Ecosystem</text><text x="31" y="75" class="scene-sub">AGENT BEHAVIOR  /  SIMULATION</text>
      <g><use href="#eco-grass" x="210" y="155"/><use href="#eco-grass" x="530" y="202"/><use href="#eco-grass" x="392" y="308"/><use href="#eco-grass" x="112" y="289"/></g>
      <path d="M140 256Q252 261 327 218T496 210" fill="none" stroke="#e5b988" stroke-dasharray="3 7" opacity=".6"/>
      <g transform="translate(125 250)"><g class="wolf-run"><g class="animal-step"><path fill="#ab694a" d="m-35 -7 15 4 8 -8 20 2 9 -7 1 -9 6 8 6 -4 2 11 11 6 -3 4 -18 1 -8 7 -2 12h-5l1 -14 -16 -2 -8 13h-6l6 -17 -12 2Z"/><path fill="#efbf8e" d="m13 -1 17 -2 -9 5 -10 2Z"/></g></g></g>
      <g transform="translate(255 242)" color="#e5c4a7"><g class="sheep-run"><g class="animal-step"><use href="#eco-sheep"/></g></g></g>
      <g transform="translate(225 146) scale(-.82 .82)" color="#accb90"><g class="sheep-graze"><use href="#eco-sheep"/></g></g>
      <g transform="translate(438 288) scale(.83)" color="#99c2c1"><use href="#eco-sheep"/></g></svg>`;
    if(id==='skytiles')return `<svg class="live-cover sky-cover" viewBox="0 0 640 360" aria-hidden="true"><defs>
      <clipPath id="sky-window"><rect x="28" y="98" width="584" height="238" rx="3"/></clipPath>
      <clipPath id="sky-lens"><rect x="192" y="121" width="260" height="190"/></clipPath>
      <g id="tile-pan"><g class="atlas-pan"><image href="./assets/projects/skytiles-map-original.webp" x="-92" y="12" width="844" height="628"/></g></g></defs>
      <rect width="640" height="360" fill="#17262c"/><text x="29" y="48" class="scene-title">SkyTiles</text><text x="31" y="75" class="scene-sub">TILE RENDERING  /  CAMERA</text>
      <g clip-path="url(#sky-window)"><use href="#tile-pan" opacity=".27"/><g clip-path="url(#sky-lens)"><use href="#tile-pan"/></g></g>
      <path d="M192 144v-23h23m214 0h23v23m0 144v23h-23m-214 0h-23v-23" stroke="#ffe0a5" stroke-width="3" fill="none"/><path d="M317 216h10m-5-5v10" stroke="#fff6d5"/></svg>`;
    if(id==='limbo')return '<svg class="cover-signal landing" viewBox="0 0 600 400" preserveAspectRatio="none" aria-hidden="true"><g transform="translate(370 375) scale(1 .30)"><circle class="landing-echo" r="35"/><circle r="17" opacity=".6"/></g></svg>';
    if(id==='arcade')return '<svg class="cover-signal circuit" viewBox="0 0 600 400" preserveAspectRatio="none" aria-hidden="true"><path id="arcade-cover-trace" d="M195 323h29l20-20h44l28-29v-23" /><use href="#arcade-cover-trace" pathLength="100"/><circle cx="195" cy="323" r="3"/><circle cx="316" cy="251" r="3"/></svg>';
    return '';
  }
  const external=(url,label,hint)=>`<a href="${escape(url)}" target="_blank" rel="noopener noreferrer"${hint?` title="${escape(hint)}" aria-label="${escape(hint)}"`:''}>${escape(label)} ↗</a>`;
  const grid = $('#project-grid');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let motionPaused = false;
  const mayAnimate = () => !motionPaused && !reducedMotion.matches;
  const appearance = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (mayAnimate()) entry.target.classList.add('work-arrived');
      appearance.unobserve(entry.target);
    }
  }, {threshold: 0.06}) : null;
  window.addEventListener('portfolio-motion', event => {
    motionPaused = event.detail.paused;
    grid.classList.toggle('motion-paused', motionPaused);
  });
  function renderProjects(){
    appearance?.disconnect();
    let additionalStarted=false;
    $('#project-grid').innerHTML=data.projects.filter(p=>filter==='all'||p.category===filter).map(p=>{
      const group=p.additional&&!additionalStarted?`<div class="project-group-heading"><span class="eyebrow">${lang==='zh'?'更多作品 / ADDITIONAL WORK':'ADDITIONAL WORK'}</span><p>${lang==='zh'?'桌游规则、碰撞实验与几何处理。':'Tabletop rules, collision studies, and geometry.'}</p></div>`:'';
      if(p.additional)additionalStarted=true;
      return `${group}<article class="project ${p.additional?'supporting':'main-work'} ${p.featured?'featured':''}" data-project="${p.id}"><a class="project-image ${p.art?'mesh-art':''} ${p.cover?'project-cover':''}" href="${escape(p.caseStudy)}" aria-label="${escape(p.caseLabel?.[lang]||tr('viewProject'))}: ${escape(p.title[lang])}" ${p.art?'':'data-label="'+escape(p.title[lang])+'"'}>${['prairie','skytiles'].includes(p.id)?'':p.composition?window.renderProjectCover(p.composition,'./',p.alt[lang]):p.art?meshArt():`<img src="./${escape(p.image)}" alt="${escape(p.alt[lang])}" loading="lazy" width="900" height="600" style="object-position:${escape(p.imagePosition||'50% 50%')}"><span class="image-fade"></span>`}${coverSignal(p.id)}<span class="image-number">${p.n}</span><span class="image-action" aria-hidden="true">↗</span></a><div class="project-copy"><div class="project-meta"><span>${escape(p.type[lang])}</span>${p.featured?'<span>'+ (lang==='zh'?'重点项目':'FEATURED') +'</span>':''}</div><h3><a href="${escape(p.caseStudy)}">${escape(p.title[lang])}</a></h3><p class="project-description">${escape(p.description[lang])}</p><div class="tags">${tags(p)}</div><div class="project-links"><a href="${escape(p.caseStudy)}">${escape(p.caseLabel?.[lang]||tr('caseStudy'))} ↗</a>${p.originalSite?external(p.originalSite,p.originalLabel?.[lang]||tr('projectWebsite'),p.originalHint?.[lang]):''}${p.repo?external(p.repo,tr('code')):''}</div></div></article>`;}).join('');
    grid.querySelectorAll('.project').forEach(card => appearance?.observe(card));
    $('#project-grid').querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>img.parentElement.classList.add('photo-fallback'),{once:true}));
  }
  function applyLanguage(){
    document.documentElement.lang=lang==='zh'?'zh-CN':'en';
    document.title=lang==='zh'?'胡哲瀚 · 游戏设计与开发作品集':'Zhehan Hu — Worlds you can play';
    document.querySelector('meta[name=description]').content=lang==='zh'?'胡哲瀚的游戏设计与开发作品集：Unity 关卡、Unreal 叙事解谜、Arduino 街机、C++ 游戏 AI 与图形技术原型。':'Zhehan Hu — game design, gameplay programming, and graphics prototypes.';
    document.querySelectorAll('[data-i18n]').forEach(el=>{const t=data.translations[lang][el.dataset.i18n];if(t!==undefined)el.innerHTML=t;});
    $('#language').textContent=lang==='en'?'中文':'EN';$('#language').setAttribute('aria-label',lang==='en'?'切换至中文':'Switch to English');
    $('#world').setAttribute('aria-label',tr('playAria'));
    $('#portrait').alt=lang==='zh'?'胡哲瀚':'Zhehan Hu';
    $('header nav').setAttribute('aria-label',lang==='zh'?'主导航':'Main navigation');
    $('.filters').setAttribute('aria-label',lang==='zh'?'按项目方向筛选':'Filter projects');
    renderProjects();
    window.dispatchEvent(new CustomEvent('portfolio-language',{detail:{lang,strings:data.translations[lang]}}));
  }
  $('#language').addEventListener('click',()=>{lang=lang==='en'?'zh':'en';try{localStorage.setItem('zh-portfolio-language',lang);}catch{}applyLanguage();});
  document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.filter;document.querySelectorAll('[data-filter]').forEach(b=>{const on=b===button;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});renderProjects();}));
  $('#portrait').addEventListener('error',()=>{const f=$('#portrait').parentElement;f.classList.add('photo-fallback');f.dataset.label=lang==='zh'?'胡哲瀚':'Zhehan Hu';},{once:true});
  $('#year').textContent=String(new Date().getFullYear());
  applyLanguage();
  if('IntersectionObserver'in window){const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('in-view');observer.unobserve(e.target);}},{threshold:.08});document.querySelectorAll('.section-heading,.about-copy,.about-visual,.contact-main').forEach(el=>{el.classList.add('reveal');observer.observe(el);});}
})();
