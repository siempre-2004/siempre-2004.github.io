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
 s.innerHTML=`<div class="osPoster"><small>TEAM 11　 /　 ${en?"WEB DEMO":"网页演示"}</small><h2>Orbit Sentinel</h2><button>▶　${en?'Play demo':'试玩演示'}</button></div>
 <div class="osBar"><span>${en?'Left click to fire　 Hold <kbd>SPACE</kbd> to boost':'左键射击　按住 <kbd>空格</kbd> 加速'}</span><a href="${url}" target="_blank" rel="noopener"> ${en?'Full game on itch.io':'在 itch.io 玩团队原版'} ↗</a></div>`;
 top.after(s);
 const outbound=s.querySelector('a'),hint=en?'Opens in a new tab':'将在新标签页打开';
 outbound.dataset.tip=hint;outbound.title='';
 let timer;
 outbound.addEventListener('click',()=>{
 clearTimeout(timer);outbound.classList.add('sent');outbound.dataset.tip=en?'Opening itch.io…':'正在打开 itch.io…';
 timer=setTimeout(()=>{outbound.classList.remove('sent');outbound.dataset.tip=hint},2200)
 });
 s.querySelector('button').onclick=()=>{
 const poster=s.firstElementChild;
 poster.hidden=true;
 const f=document.createElement('canvas'),c=f.getContext('2d'),bar=s.lastElementChild;
 f.width=1080;f.height=600;f.tabIndex=0;f.style.cssText='display:block;width:100%;touch-action:none;background:#050510;cursor:crosshair';
 f.setAttribute('aria-label',en?'Orbital shooting demo':'轨道射击演示');
 bar.before(f);window.dispatchEvent(new Event('play-surface'));s.scrollIntoView({block:'center'});f.focus({preventScroll:true});
 function control(label){const el=document.createElement('button');el.textContent=label;bar.append(el);return el}
 const boost=control(en?'Boost':'加速'),quit=control(en?'Exit demo':'退出演示');
 let speed=false,spin=0,angle=0,x=540,y=300,score=0,hp=3,shots=[],foes=[],last=0,next=0,t=0;
 const key=bar.querySelector('kbd');
 function accelerate(on){speed=on;key.classList.toggle('lit',on)}
 boost.className='touchBoost';
 boost.style.touchAction='none';
 boost.onpointerdown=e=>{boost.setPointerCapture(e.pointerId);accelerate(true)};
 boost.onlostpointercapture=()=>accelerate(false);
 f.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();accelerate(true)}};
 f.onkeyup=e=>{if(e.code==='Space')accelerate(false)};f.onblur=()=>accelerate(false);
 quit.onclick=()=>{accelerate(false);f.remove();window.dispatchEvent(new Event('play-surface'));boost.remove();quit.remove();poster.hidden=false;poster.querySelector('button').focus()};
 f.onpointerdown=e=>{
 f.focus({preventScroll:true});
 if(!hp){requestAnimationFrame(frame);embers=[];hp=3;score=t=next=0;foes=[];shots=[];return}
 const r=f.getBoundingClientRect(),a=Math.atan2((e.clientY-r.top)*600/r.height-y,(e.clientX-r.left)*1080/r.width-x);
 shots.push({x,y,a})
 };
 function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 let embers=[];
 function burst(x,y,color){
 for(let i=0;i<24;i++){const a=Math.random()*6.28,v=20+Math.random()*150;embers.push({x,y,vx:v*Math.cos(a),vy:v*Math.sin(a),life:.2+Math.random()*.46,color})}}
 const core=document.createElement('canvas');core.width=core.height=216;
 const g=core.getContext('2d');g.translate(108,108);g.scale(2,2);
 const ring=(i,r,n=6)=>[Math.sin(i*2*Math.PI/n)*r,-Math.cos(i*2*Math.PI/n)*r];
 function facet(a,b,d,fill){g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...d);g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle='#582810';g.lineWidth=1;g.stroke()}
 for(let i=0;i<6;i++){
 const a=ring(i,25),b=ring(i+1,25),d=ring(i+.5,47),e=ring(i,47);
 facet([0,0],a,b,i%2?'#fff6af':'#fffbd4');facet(a,b,d,'#9d4516');
 facet(a,d,e,i%2?'#ffe065':'#fff49c');facet(a,e,ring(i-.5,47),'#ffce50');
 for(let j=1;j<6;j++){g.beginPath();g.arc((a[0]+b[0])*.5+(d[0]-(a[0]+b[0])*.5)*j/6,(a[1]+b[1])*.5+(d[1]-(a[1]+b[1])*.5)*j/6,1.4,'0',7);g.fillStyle='#ffb44d';g.fill()}
 }
 function frame(now){
 if(!f.isConnected)return;
 const dt=Math.min(.04,(now-last)/1000);last=now;
 if(!hp){accelerate(false);return}
 requestAnimationFrame(frame);
 t+=dt;spin+=dt*(speed?1.55:.54);angle+=dt*(speed?3.6:1.05);x=540+55*Math.cos(angle);y=300+55*Math.sin(angle);
 c.clearRect(0,0,1080,600);
 for(let i=1;i<42;i++)dot(i*193%1080,i*i*41%600,i%3*.55,'#a0a8ca66');
 function glow(x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');dot(x,y,r,g)}
 glow(540,300,149,'#ed8d3044');
 c.save();c.translate(540,300);c.rotate(spin);c.drawImage(core,-54,-54,108,108);
 c.strokeStyle='#cb813c';c.beginPath();c.moveTo(0,-46);c.lineTo(0,-98);c.stroke();
 c.rotate(angle-spin);c.shadowColor='#3fffff';c.shadowBlur=16;c.lineWidth=3;c.strokeStyle='#74fff9';c.beginPath();c.arc(0,0,55,-.49,.49);c.stroke();
 c.lineWidth=1;c.strokeStyle='#fff';c.setLineDash([1,3]);c.beginPath();c.arc(0,0,51,-.55,.55);c.stroke();
 c.restore();
 for(let j=1;j<(speed?29:7);j++)dot(55*Math.cos(angle-.46-j*.036)+540,55*Math.sin(angle-.46-j*.036)+300,2-j*.06,'#69efffaa');
 for(const e of embers){e.life-=dt;e.x+=e.vx*dt;e.y+=e.vy*dt;dot(e.x,e.y,Math.max(0,e.life*5),e.color)}
 embers=embers.filter(e=>e.life>0);
 if(t>=next){const a=Math.random()*6.28;foes.push({color:['#ff462a','#8a47fa','#ceff20','#21d447','#ff9f32'][Math.floor(Math.random()*5)],x:540+540*Math.cos(a),y:300+300*Math.sin(a)});next=t+Math.max(.55,1.65-t*.025)}
 for(const b of shots){b.x+=740*dt*Math.cos(b.a);b.y+=740*dt*Math.sin(b.a);for(let i=0;i<8;i++)dot(b.x-i*4*Math.cos(b.a),b.y-i*4*Math.sin(b.a),5-i*.6,'#ffd679')}
 shots=shots.filter(b=>b.x>0&&b.x<1080&&b.y>0&&b.y<600);
 foes=foes.filter(o=>{
 let a=Math.atan2(y-o.y,x-o.x);o.x+=dt*106*Math.cos(a);o.y+=dt*106*Math.sin(a);
 const i=shots.findIndex(b=>Math.hypot(o.x-b.x,o.y-b.y)<26);
 if(i>=0){burst(o.x,o.y,o.color);shots.splice(i,1);score++;return false}
 if(Math.hypot(o.x-x,o.y-y)<26||Math.hypot(o.x-540,o.y-300)<52){hp=Math.max(0,hp-1);return false}
 glow(o.x,o.y,58,o.color+'77');c.save();c.translate(o.x,o.y);c.rotate(a);c.shadowBlur=11;c.shadowColor=o.color;
 if(o.color==='#ff9f32'){c.fillStyle='#b38838';c.beginPath();c.moveTo(24,0);c.lineTo(-14,10);c.lineTo(-14,-10);c.fill();dot(-15,0,8,'#fb6923');for(let k=0;k<12;k++)dot(-19-Math.random()*30,Math.random()*14-7,Math.random()*2,'#ffc259')}
 else{dot(0,0,12,o.color);c.strokeStyle='#80edf9';c.beginPath();c.arc(0,0,19,2.66,3.66);c.stroke();for(let i=0;i<6;i++)dot(-23-i*4,Math.sin(t*3+i)*2,1,'#fefad977')}c.restore();return true});
 c.fillStyle='#e4fff9';c.font='26px system-ui';c.fillText((en?'Hits ':'击落 ')+score,62,61);
 for(let i=0;i<3;i++){c.fillStyle=i<hp?'#fa506a':'#432637';c.fillRect(800+i*73,45,69,10)}
 if(!hp){c.fillStyle='#071522dc';c.fillRect(0,0,1080,600);c.fillStyle='white';c.textAlign='center';c.font='38px system-ui';c.fillText((en?'Hits ':'击落 ')+score+(en?'   ·   Click to retry':'   ·   点击再来一次'),540,315);c.textAlign='left'}
 }
 requestAnimationFrame(frame)
 };
 if(location.hash==='#orbit-sentinel')requestAnimationFrame(()=>s.scrollIntoView())
}
window.addEventListener('portfolio-language',sync);sync();
})();