(()=>{
const q=s=>document.querySelector(s),tip=document.createElement('div');
tip.id='navCue';tip.setAttribute('role','status');document.body.append(tip);
let timer,previous;
function hide(){clearTimeout(timer);tip.hidden=true}
function show(el,msg){
 hide();const r=el.getBoundingClientRect();if(!r.width||r.bottom<0)return;
 tip.textContent=msg;tip.hidden=false;
 const x=Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,r.left+Math.min(48,r.width/2)-tip.offsetWidth/2));
 tip.style.left=x+'px';tip.style.top=r.bottom+12+'px';
 tip.style.setProperty('--tip',r.left+Math.min(40,r.width/2)-x+'px');
 timer=setTimeout(hide,4300)
}
for(const e of ['scroll','resize','pointerdown'])window.addEventListener(e,hide,{passive:true});
window.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
function sync(){
 const b=q('#case-language,#language'),home=q('.case-header .brand');
 if(!b)return;
 const en=document.documentElement.lang.startsWith('en'),swap=en?'切换到中文':'Switch to English',back=en?'Click zh to return to the portfolio':'点击左上角 zh，返回作品集';
 b.innerHTML='<span lang="zh">中文</span><span lang="en">EN</span>';
 b.children[+en].className='currentLang';b.setAttribute('aria-label',swap);
 function bind(el,msg){el.onmouseenter=el.onfocus=()=>show(el,msg);el.onmouseleave=el.onblur=hide}
 bind(b,swap);
 if(home){home.setAttribute('aria-label',back);bind(home,back)}
 if(previous===undefined)show(home||b,home?back:swap);
 previous=en;
 const link=q('.project-links a[href$="mini-games.html"]');
 if(link&&!q('.orbitLink'))link.insertAdjacentHTML('beforebegin','<a class="orbitLink" href="./projects/mini-games.html#orbit-sentinel">▶ '+(en?'Play':'试玩')+' Orbit Sentinel</a>');
 const top=q('.case-top');
 if(!location.pathname.endsWith('/mini-games.html')||!top||q('#orbit-sentinel'))return;
 const s=document.createElement('section');s.id='orbit-sentinel';s.className='wrap';
 const url='https://cleptiq.itch.io/orbit-sentinel-team-11';
 s.innerHTML=`<div class="osPoster"><small>TEAM 11　 /　 UNITY WEBGL</small><h2>Orbit Sentinel</h2><p>${en?'Defend your planet. How long can you survive?':'敌人不断逼近，你能守住这颗星球多久？'}</p><button>▶　${en?'Run game':'开始游戏'}</button></div>
 <div class="osBar"><span>${en?'Left click to fire · Hold Space to speed up':'鼠标左键射击 · 按住空格加速'}</span><a href="${url}" target="_blank" rel="noopener">itch.io ↗</a></div>`;
 top.after(s);
 s.querySelector('button').onclick=()=>{
 const poster=s.firstElementChild;
 poster.hidden=true;
 const f=document.createElement('iframe');f.title='Orbit Sentinel · Team 11';f.allowFullscreen=true;f.allow='autoplay; fullscreen; gamepad';f.src='https://html-classic.itch.zone/html/9975886/index.html?v=1782569424';
 const bar=s.lastElementChild;
 for(const full of [true,false]){
 const btn=document.createElement('button');btn.textContent=full?(en?'Fullscreen':'全屏'):(en?'Exit game':'退出游戏');
 btn.onclick=()=>{if(full){f.requestFullscreen?.();return}f.remove();bar.querySelectorAll('button').forEach(x=>x.remove());poster.hidden=false;poster.querySelector('button').focus()};
 bar.append(btn)}
 bar.before(f);s.scrollIntoView({block:'center'});f.focus()
 };
 if(location.hash==='#orbit-sentinel')requestAnimationFrame(()=>s.scrollIntoView())
}
window.addEventListener('portfolio-language',sync);sync();
})();