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
 if(link&&!q('.orbitLink'))link.insertAdjacentHTML('beforebegin','<a class="orbitLink" href="./projects/mini-games.html#orbit-sentinel">▶ '+(en?'Orbit Sentinel demo':'Orbit Sentinel 试玩')+'</a>');
 const top=q('.case-top');
 if(!location.pathname.endsWith('/mini-games.html')||!top||q('#orbit-sentinel'))return;
 const s=document.createElement('section');s.id='orbit-sentinel';s.className='wrap';
 const url='https://cleptiq.itch.io/orbit-sentinel-team-11';
 s.innerHTML=`<div class="osPoster"><small>TEAM 11　 /　 UNITY WEBGL</small><h2>Orbit Sentinel</h2><p>${en?'Defend your planet. How long can you survive?':'敌人不断逼近，你能守住这颗星球多久？'}</p><button>▶　${en?'Play demo':'试玩演示'}</button></div>
 <div class="osBar"><span>${en?'Click or tap to fire · Space or Boost to accelerate':'点击射击 · 按住空格或加速键提速'}</span><a href="${url}" target="_blank" rel="noopener"> ${en?'Full game on itch.io':'在 itch.io 玩团队原版'} ↗</a></div>`;
 top.after(s);
 s.querySelector('button').onclick=()=>{
 const poster=s.firstElementChild;
 poster.hidden=true;
 const f=document.createElement('canvas'),c=f.getContext('2d'),bar=s.lastElementChild;
 f.width=1080;f.height=600;f.tabIndex=0;f.style.cssText='display:block;width:100%;touch-action:none;background:#091621';
 f.setAttribute('aria-label',en?'Orbital shooting demo':'轨道射击演示');
 bar.before(f);s.scrollIntoView({block:'center'});f.focus({preventScroll:true});
 function control(label){const el=document.createElement('button');el.textContent=label;bar.append(el);return el}
 const boost=control(en?'Boost':'加速'),quit=control(en?'Exit demo':'退出演示');
 let speed=false,angle=0,x=540,y=300,score=0,hp=3,shots=[],foes=[],last=0,next=0,t=0;
 boost.style.touchAction='none';
 boost.onpointerdown=e=>{boost.setPointerCapture(e.pointerId);speed=true};
 boost.onlostpointercapture=()=>speed=false;
 f.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();speed=true}};
 f.onkeyup=f.onblur=()=>speed=false;
 quit.onclick=()=>{f.remove();boost.remove();quit.remove();poster.hidden=false;poster.querySelector('button').focus()};
 f.onpointerdown=e=>{
 f.focus({preventScroll:true});
 if(!hp){hp=3;score=t=next=0;foes=[];shots=[];return}
 const r=f.getBoundingClientRect(),a=Math.atan2((e.clientY-r.top)*600/r.height-y,(e.clientX-r.left)*1080/r.width-x);
 shots.push({x,y,a})
 };
 function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 function frame(now){
 if(!f.isConnected)return;
 requestAnimationFrame(frame);
 const dt=Math.min(.04,(now-last)/1000);last=now;
 if(!hp)return;
 t+=dt;angle+=dt*(speed?1.65:.45);x=540+188*Math.cos(angle);y=300+119*Math.sin(angle);
 c.clearRect(0,0,1080,600);
 for(let i=1;i<150;i++)dot(i*193%1080,i*i*41%600,i%3*.6,'#aad6de99');
 c.strokeStyle='#78aec880';c.beginPath();c.ellipse(540,300,188,119,0,0,7);c.stroke();
 dot(540,300,52,'#ffbf5820');dot(540,300,37,'#ffcf81');dot(540,300,29,'#ffecbd');
 dot(x,y,24,'#93ffea44');dot(x,y,18,'#9df8e4');dot(x+4,y+4,13,'#34778b');
 if(t>=next){const a=Math.random()*6.28;foes.push({x:540+540*Math.cos(a),y:300+300*Math.sin(a)});next=t+Math.max(.55,1.65-t*.025)}
 for(const b of shots){b.x+=740*dt*Math.cos(b.a);b.y+=740*dt*Math.sin(b.a);dot(b.x,b.y,6,'#fff')}
 shots=shots.filter(b=>b.x>0&&b.x<1080&&b.y>0&&b.y<600);
 foes=foes.filter(o=>{
 let a=Math.atan2(y-o.y,x-o.x);o.x+=dt*106*Math.cos(a);o.y+=dt*106*Math.sin(a);
 const i=shots.findIndex(b=>Math.hypot(o.x-b.x,o.y-b.y)<26);
 if(i>=0){shots.splice(i,1);score++;return false}
 if(Math.hypot(o.x-x,o.y-y)<33){hp=Math.max(0,hp-1);return false}
 c.save();c.translate(o.x,o.y);c.rotate(a);c.fillStyle='#ff907c';c.beginPath();c.moveTo(19,0);c.lineTo(-16,14);c.lineTo(-9,0);c.lineTo(-16,-14);c.fill();c.restore();return true});
 c.fillStyle='#e4fff9';c.font='26px system-ui';c.fillText('♥ '.repeat(hp)+'    '+(en?'Hits ':'击落 ')+score,30,49);
 if(!hp){c.fillStyle='#071522dc';c.fillRect(0,0,1080,600);c.fillStyle='white';c.textAlign='center';c.font='38px system-ui';c.fillText((en?'Hits ':'击落 ')+score+(en?'   ·   Click to retry':'   ·   点击再来一次'),540,315);c.textAlign='left'}
 }
 requestAnimationFrame(frame)
 };
 if(location.hash==='#orbit-sentinel')requestAnimationFrame(()=>s.scrollIntoView())
}
window.addEventListener('portfolio-language',sync);sync();
})();