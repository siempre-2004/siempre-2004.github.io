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
}
function demoLink(){
 const links=q('[data-project="mini"] .project-links');
 if(!links||links.querySelector('.orbitLink'))return;
 const en=document.documentElement.lang.startsWith('en');
 const url='./projects/mini-games.html?v=turret1';
 links.closest('article').querySelectorAll('a[href$="mini-games.html"]').forEach(a=>{a.href=url});
 links.insertAdjacentHTML('afterbegin','<a class="orbitLink" href="'+url+'#orbit-sentinel">▶ '+(en?'Orbit Sentinel demo':'Orbit Sentinel 试玩')+'</a>');
}
const grid=q('#project-grid');
if(grid){
 demoLink();
 new MutationObserver(demoLink).observe(grid,{childList:true});
}
window.addEventListener('portfolio-language',sync);sync();
})();
