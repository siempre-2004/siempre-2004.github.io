(()=>{
const style=document.createElement('style')
style.textContent="#ford{--paper:#f2e5c6;--ink:#302f26;--red:#953f2b;--jade:#215f55;background:var(--paper);color:var(--ink);padding:clamp(13px,2.8vw,40px);border-radius:9px;position:relative;z-index:5;margin-block:22px 50px;scroll-margin-top:80px;font:16px/1.6 system-ui}\n#ford *{box-sizing:border-box}#ford h2{font:500 clamp(24px,3vw,44px)/1.25 Georgia,\"Songti SC\",serif;color:inherit;margin:6px 0 12px}\n#ford header,#ford footer,#ford .moves{display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:space-between}\n#ford small{font:600 13px/1.5 monospace;letter-spacing:.06em;color:#72422f}\n#ford button{cursor:pointer;color:inherit;background:none;border:1px solid #73684d80;padding:9px 15px;border-radius:5px;font:inherit;min-height:44px}\n#ford button:focus-visible,#ford button:hover{outline:2px solid #925236;outline-offset:2px}\n#ford .go{background:var(--jade);color:white}\n#ford .atlas{height:clamp(215px,22vw,320px);position:relative;isolation:isolate;background:#e6d7b4;border:1px solid #a79672;border-radius:5px;margin:14px 0;overflow:hidden}\n#ford svg{width:100%;height:100%;position:absolute;inset:0;pointer-events:none}\n#ford .site{position:absolute;top:51%;transform:translate(-50%,-50%);width:20%;text-align:center}\n#ford .site span{position:absolute;top:calc(100% + 7px);left:50%;transform:translateX(-50%);font-size:13px;white-space:nowrap}\n#ford .coin{padding:0;border:3px double #fff4cd;border-radius:50%;width:clamp(44px,5vw,66px);aspect-ratio:1;background:var(--jade);color:#fff9dd;box-shadow:0 3px #153f39,0 6px 9px #48371645;font:bold clamp(16px,2vw,25px) Georgia,serif}\n#ford .enemy{background:var(--red);box-shadow:0 3px #662212}\n#ford .empty{background:#e1d4b1;color:#726548;border:1px dashed;box-shadow:none}\n#ford .target{outline:2px dashed #206555;outline-offset:5px;background:#fff7dc;color:#205549}\n#ford [data-pick]{touch-action:none;cursor:grab;user-select:none}\n#ford .banner{position:absolute;top:8%;left:6%;color:var(--jade);font-weight:bold}#ford .east{left:auto;right:6%;color:var(--red)}\n#ford .moves{justify-content:flex-start;margin-top:10px}\n#ford .card{background:#fffae9;color:#713721;border:3px double;padding:10px;min-width:78px;box-shadow:0 3px 4px #50321624}\n#ford .battle{padding:12px 0;display:flex;gap:12px;align-items:center;flex-wrap:wrap}\n#ford .slot{border:2px dashed #836847;padding:16px;text-align:center;border-radius:6px;flex:1;min-width:100px}\n#ford [role=status]{font-weight:600;line-height:1.6;margin:12px 0;color:#25493e}\n#ford details{border-top:1px solid #463e322e;margin-top:18px;padding-top:12px;font-size:14px}#ford summary{cursor:pointer}#ford .dragging{position:fixed;z-index:999;pointer-events:none;transform:translate(-50%,-65%) rotate(-8deg);opacity:.9}\n#ford .selected{outline:3px solid #be7f30;outline-offset:3px}\n#ford .log{color:#68452e;font-size:14px}#ford .hint{font-size:14px}\n#ford button:disabled{cursor:default;outline:none}\n@media(max-width:520px){#ford .site span{font-size:11px}#ford .battle{gap:8px}#ford .card{min-width:62px;padding:8px}#ford .slot{padding:12px 4px;min-width:73px}}"
document.head.append(style)
let turn,ap,pos,bridge,used,hand,foe,phase,note,history,sel,drag,box,L
const reset=()=>{turn=1;ap=3;pos=0;bridge=0;used=false;phase='move';note='';history=[];sel='';hand=[0,1];foe=[2,3]}
reset()
function mount(){
 const top=document.querySelector('.case-top')
 if(!top||document.getElementById('ford'))return
 L=(a,b)=>document.documentElement.lang.startsWith('en')?b:a
 box=document.createElement('section');box.id='ford';box.className='wrap'
 top.after(box)
 box.onclick=e=>{
 const b=e.target.closest('button')
 if(!b||drag)return
 const {pick,drop,action}=b.dataset
 if(pick){if(pick!=='army'){fight(+pick);draw()}else{sel='army';b.classList.add('selected');box.querySelector('[role=status]').textContent=guide()}return}
 if(drop)move(+drop)
 if(action==='reset')reset()
 if(action==='build'&&pos===1&&!bridge&&ap>0){bridge=1;ap--}
 if(action==='end'&&(bridge===1||pos===2)){turn++;bridge=2;ap=3;used=false}
 draw()
 }
 box.onpointerdown=e=>{
 const b=e.target.closest('[data-pick]')
 if(!b||drag||e.button!==0)return
 b.setPointerCapture(e.pointerId);drag={b,id:e.pointerId,x:e.clientX,y:e.clientY}
 }
 box.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5){
 const g=drag.ghost=drag.b.cloneNode(true);g.classList.add('dragging');box.append(g)}
 if(drag.ghost)Object.assign(drag.ghost.style,{left:e.clientX+'px',top:e.clientY+'px'})
 }
 box.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return
 const {b,ghost}=drag;drag=null
 if(!ghost)return
 ghost.remove();const target=document.elementFromPoint(e.clientX,e.clientY)
 if(b.dataset.pick==='army'){
 const site=target?.closest('[data-site]')
 if(site)move(+site.dataset.site)
 }else if(target?.closest('.slot'))fight(+b.dataset.pick)
 draw()
 }
 box.onpointercancel=()=>{drag?.ghost?.remove();drag=null}
 draw()
}
function legal(i){return phase==='move'&&!used&&ap>0&&i>pos&&i-pos<=2&&(i<=1||bridge===2)}
function move(i){if(!legal(i))return
 pos=i;used=true;ap--;sel=''
 if(i===3)phase='battle'
}
const guide=()=>phase==='won'?L('拿下了对岸的据点！剩下的兵牌换回一枚小城标记。','You took the outpost. Your survivors form one small city.'):phase==='lost'?L('渡河的部队全军覆没。换个出牌顺序再试试。','Your force was defeated. Try another card order.'):phase==='battle'?L('遇敌必须停下。把一张兵牌拖到出牌区，或直接点牌。','Stop on contact. Drag a card into the duel or tap it.'):bridge===1?L('桥还在修。这支部队已经动过了，结束回合，等桥通了再走。','Construction takes one turn. End your turn to finish the bridge.'):pos===0?L('把绿色的唐军拖到西岸，或直接点西岸。河上还没有桥。','Drag Tang to the west bank or tap the bank. There is no bridge yet.'):!bridge?L('部队到岸了。花 1 点行动力架桥，下回合就能过河。','Spend 1 AP to build a bridge. It opens next turn.'):pos===1?L('桥通了！拖到宋军所在的据点，一次走两步；也可以先停在东岸。','Cross in two steps to attack Song, or stop on the east bank.'):L('这支部队本回合已经移动过了。下回合再进攻。','This unit has moved. Attack next turn.')
function names(){return [L('进攻','Attack'),L('防御','Guard'),L('治疗','Heal'),L('进攻','Attack')]}
const pts=[3,2,4,5]
function fight(k){
 if(phase!=='battle'||!hand.includes(k))return
 const j=foe[0],n=names(),a=k%3,b=j%3,win=a===b?pts[k]>pts[j]:(a-b+3)%3===1
 history.push(n[k]+' '+pts[k]+' × '+n[j]+' '+pts[j]+(win?L('　宋军弃牌',' · Song discards'):L('　唐军弃牌',' · Tang discards')))
 if(win)foe.shift();else hand.splice(hand.indexOf(k),1)
 if(!foe.length)phase='won'
 if(!hand.length)phase='lost'
}
function draw(){
 const end=phase==='won'||phase==='lost',battle=phase==='battle'
 const sites=L(['唐营','西岸','东岸','宋军据点'],['Camp','West','East','Outpost'])
 const info=box.querySelector('details')?.open
 box.innerHTML=`<header><small>${L('规则试玩　/　唐军渡河','PLAY THE RULES　/　RIVER CROSSING')}</small><button data-action="reset">↺ ${L('重来','Reset')}</button></header>
<h2>${L('两回合，能拿下对岸吗？','Can you take the far bank in two turns?')}</h2>
<footer><b>${L('第 '+turn+' 回合','Turn '+turn)}　${'●'.repeat(ap)+'○'.repeat(3-ap)}　${ap}/3 AP</b><span class="hint">${L('一枚小城代表两名士兵','One small city = two soldiers')}</span></footer>
<div class="atlas"><svg aria-hidden="true" viewBox="0 0 800 260" preserveAspectRatio="none">
<defs><pattern id="waves17" width="38" height="12" patternUnits="userSpaceOnUse"><path d="M0 6Q10 0 19 6T38 6" fill="none" stroke="#e1eee2" opacity=".53"/></pattern></defs>
<path fill="#b8bf92" d="M0 0H345Q440 66 331 260H0Z"/><path fill="#d3ae83" d="M472 0H800V260H421Q516 97 472 0"/>
<path id="river17" fill="#73a7a2" d="M345 0Q440 66 331 260H421Q516 97 472 0Z"/><use href="#river17" fill="url(#waves17)"/>
<path fill="#6d885d" opacity=".48" d="M0 260L68 204 99 232 140 186 220 260ZM110 260L204 208 263 260Z"/>
<path fill="#79523c" opacity=".42" d="M580 260V220H602V201L627 185 653 201V220H710V210H760V220H800V260Z"/>
<path d="M88 133H326M478 133H712" stroke="#805634" stroke-width="5" stroke-dasharray="9 5"/>
${bridge?'<path d="M292 133H508" stroke="#62412b" stroke-width="28" opacity="'+(bridge===1?'.36':'1')+'"/><path d="M292 133H508" stroke="#f3c383" stroke-width="21" stroke-dasharray="9 3"/>':''}</svg>
<b class="banner">${L('唐 · 丘陵','Tang · Hills')}</b><b class="banner east">${L('宋 · 平原','Song · Plains')}</b>
${sites.map((s,i)=>{
 const own=pos===i&&phase!=='lost',enemy=i===3&&phase!=='won',can=legal(i)
 return '<div class="site" data-site="'+i+'" style="left:'+ [11,36,64,89][i]+'%"><button aria-label="'+s+'" class="coin '+(own?'':enemy?'enemy':'empty')+(can?' target':'')+'" '+(own&&!used&&phase==='move'?'data-pick="army"':can?'data-drop="'+i+'"':'disabled')+'>'+(battle&&i===3?'⚔':own?L('唐','T'):enemy?L('宋','S'):can?'→':'·')+'</button><span>'+(phase==="won"&&i===3?L("唐军驻守","Captured"):s)+'</span></div>'}).join('')}</div>
<div role="status">${guide()}</div>
${!bridge&&pos===1?'<button class="go" data-action="build">'+L('架桥 · 1 AP','Build bridge · 1 AP')+'</button>':bridge===1||pos===2?'<button class="go" data-action="end">'+L('结束回合','End turn')+'</button>':''}
${battle||end?'<div class="hint">'+L('进攻克治疗，治疗克防御，防御克进攻。同类比点数，赢家留牌。','Attack beats Heal, Heal beats Guard, Guard beats Attack. Higher value breaks type ties. Winner keeps the card.')+'</div><div class="log">'+history.join('<br>')+'</div><b>'+L('唐军剩余 ','Tang ')+hand.length+L(' 张　宋军剩余 ',' · Song ')+foe.length+L(' 张','')+'</b>':''}
${battle?'<div class="battle">'+hand.map(k=>'<button class="card" data-pick="'+k+'">'+names()[k]+' '+pts[k]+'</button>').join('')+'<div class="slot">'+L('在这里出牌','Drop here')+'</div></div>':''}
<details ${info?'open':''}><summary>${L('这段试玩用了哪些规则？','Which rules are in play?')}</summary>${L('按规则书第 5–7 页，普通回合有 3 点行动力。每花 1 点可调动一支部队，最多走两步。岸边有兵才能架桥，下一回合完工。这里截取唐、宋两支小城部队的遭遇战，双方约定单张出牌。为了方便复盘，宋军原地防守，双方手牌和宋军的出牌顺序固定。两回合是挑战目标，完整游戏要攻下所有都城。试玩省略其他部队、特殊回合、外交和指令牌。','Rulebook pp. 5–7. Each ordinary turn gives 3 AP. Spend 1 AP to move one unit up to two nodes. Build from a riverbank and cross next turn. Two small cities agree to single-card duels. Song holds position. Hands and enemy order are fixed for replay. Two turns is a challenge, not the full victory condition of taking every capital. Other units, special turns, diplomacy and command cards are omitted.')}</details>`

}
window.addEventListener('portfolio-language',mount)
document.addEventListener('DOMContentLoaded',mount)
})()