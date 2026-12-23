'use strict'
const names=['蜀','燕','宋','唐'],colors=['#176750','#a54220','#344f89','#762957'],grounds=['高原','冰原','平原','丘陵'],types=['进攻','防御','治疗'],cmd=[1,2,0,1]
const P=[],links=[],water={},key=(a,b)=>[a,b].sort((x,y)=>x-y).join('-')
function region(k,points,lines){
 const offset=P.length
 points.split(' ').forEach(t=>{let [x,y,s]=t.split(',');P.push({x:+x,y:+y,s:s||'',k});links.push([])})
 for(let l of lines.split(' ')){let path=l.split('-').map(x=>+x+offset);path.slice(1).forEach((b,i)=>edge(path[i],b))}
}
function edge(a,b,bridge=false){links[a].push(b);links[b].push(a);if(bridge)water[key(a,b)]=P[a].k===P[b].k}
region(0,'56,57,p 148,86 230,74 92,151 208,144 53,181 169,182 229,196 78,232 199,247 142,275 81,297 22,325 104,385 209,368 276,317 270,257,d 300,155 335,39 420,43 490,32,p 543,44 575,36 426,90 550,109 416,135 508,149 452,191 540,196 407,250 479,274 392,347 480,338 327,366','0-1-2-4-17 0-3-1-4 2-3-5 6-7-9-6-8-11 8-10 7-16-9-15-14-13-12 15-16-17 15-33 19-20-21-22 19-23-24-26-23-25-26-27-28 27-29-31 27-30-32')
region(1,'657,30 719,38 778,28 828,60 918,24,p 1035,23 1088,69,p 998,86 705,91 744,89 770,130,m 837,134 668,122 724,180 806,203 661,210,p 759,230 942,194 1024,181 1098,147 1149,141 1175,208 1108,210 1035,227 980,235 912,274,d 868,308 1006,313 742,315 717,360 811,341','0-12-15-13-12 1-9-8-10-9 2-4 2-3-10-13 2-11 10-14 10-16 5-6-20-22-21-20 5-7-18-24-25-26-17-23 25-27 19-22 19-21 28-29-30-26')
region(2,'704,507 751,500 847,493 686,557 658,624 679,686 706,705 737,621,m 782,617 770,675,m 765,723 791,793,p 830,564,m 847,608 825,655 856,706 901,619 962,631,p 982,443,d 963,487 1089,450 1084,514 973,549 1031,561 1134,605 1056,621 1074,677 961,711 1025,749 1132,696,p','0-1-2-12-13-14-16-17-23-25-26-27-28-29 1-3-4-5-6 1-7-9-10-11 9-8-14-9-15 13-16 18-19-22-23-21-20 18-21 23-24 26-28')
region(3,'23,445 72,446 14,482 58,507,m 122,504,m 198,445 188,508,m 107,546 206,581 149,603 235,510 288,457 312,550 344,444 387,440 356,509 462,442 537,455 453,538 524,528 460,582 574,564 580,624 494,661 520,796,p 362,638 316,684 399,746 368,805 148,668 41,677 40,736,p 154,712 224,705 66,808 167,824 237,789,d','0-1-2-0-3-2 1-4-5-6-8-9-7-4 3-7 5-12-11-10 11-13-15-14 16-18-17 18-19-20-18 20-22-23-21 23-24 25-26-27-28 29-30-35-31-32-34-33-35 30-36 32-33')
const S=0,Y=34,O=65,T=95
;[[2,18],[18,19],[17,27],[33,31],[22,Y],[28,Y+12],[33,T+13],[32,T+16],[Y+3,Y+7],[Y+11,Y+17],[Y+17,Y+19],[Y+16,Y+30],[Y+27,O+20],[O+15,O+27],[T+9,T+29],[T+12,T+20],[T+15,T+25],[T+26,T+33],[T+21,O+4],[T+22,O+4]].forEach(([a,b])=>edge(a,b,true))
const setup=[[4,17,27,1,9,15,22,32,8],[7,12,17,9,13,18,22,26,27],[14,4,23,1,7,9,21,26,16],[8,11,20,5,13,21,26,33,7]]
const offsets=[S,Y,O,T],pick=n=>Math.floor(Math.random()*n),shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=pick(i+1);[a[i],a[j]]=[a[j],a[i]]}return a},roll=()=>1+pick(6)
let G,selected=null,options=[],drag,timer
function fresh(h){
 G={h,units:[],id:0,r:1,turn:0,ap:3,log:[],bridges:{},grain:[],passes:{},truce:[],taken:[0,0,0,0],setup:true,offer:null}
 for(const [k,open] of Object.entries(water))G.bridges[k]={open,lock:0}
 setup.forEach((row,k)=>{row.forEach((n,i)=>{let a=n+offsets[k];if(i===8)G.grain[k]=a;else add(k,a,i===0?10:i<3?5:2,0)})})
}
function add(k,a,v,last=G.r){let u={k,a,v,last,id:++G.id};G.units.push(u);return u}
const army=k=>G.units.filter(u=>u.k===k),at=a=>G.units.filter(u=>u.a===a),unit=id=>G.units.find(u=>u.id===id),cap=k=>army(k).find(u=>u.v===10),power=k=>army(k).reduce((s,u)=>s+(u.hp??u.v),0),living=()=>names.map((_,k)=>k).filter(k=>cap(k)),log=s=>{G.log.unshift(s);G.log.length=30<G.log.length?30:G.log.length}
const ally=(a,b)=>a!==b&&G.pact&&G.pact.p.includes(a)&&G.pact.p.includes(b),friend=(a,b)=>a===b||ally(a,b),pal=k=>G.pact?.p.includes(k)?G.pact.p.find(x=>x!==k):null
const tiles=['..g..','rbrbr','...r.','.rb.b','g..bg','bgr.r','rrbg.','..gbb','g brrb'.replace(' ','')]
const tile=()=>tiles[(G.r-1)%9][Math.floor((G.r-1)/9)%5],allow=(a,k)=>tile()==='r'&&P[a].k===k||tile()==='b'&&P[a].k!==k?3:2
function start(){
 G.setup=false
 let dice=names.map(()=>roll());G.turn=dice.indexOf(Math.max(...dice));G.first=G.turn
 log('掷骰定先手 · '+dice.map((d,k)=>names[k]+d).join('　')+'，'+names[G.turn]+'先行');begin()
}
function begin(){
 let k=G.turn
 G.ap=3
 if(tile()==='g'){
 G.ap=0;let a=G.grain[k],f=army(k),v=f.filter(u=>u.v===2).length<5?2:f.filter(u=>u.v===5).length<2?5:0
 if(a!=null&&v&&space(a,v)&&!at(a).some(u=>!friend(u.k,k))){add(k,a,v);log(names[k]+'国粮仓补兵 +'+v)}
 else log(names[k]+'国本次未补兵（粮仓失守、已满或兵力达上限）')
 }
}
function space(a,v){return at(a).length<3&&(v!==5||!at(a).some(u=>u.v===5))&&!(P[a].s==='p'&&v>2)}
function end(){
 if(G.b||G.over)return
 selected=null;options=[]
 do{
 G.turn=(G.turn+1)%4;G.path=null
 if(G.turn===G.first){
 G.r++
 for(let b of Object.values(G.bridges))if(b.due===G.r){b.open=!b.open;b.lock=G.r+1;delete b.due}
 G.truce=G.truce.filter(t=>t.end>G.r)
 if(G.pact&&G.pact.end<=G.r)dissolve()
 if(G.r>=5&&!G.pact&&living().length>2){G.council=true;G.ranks=shuffle(living()).sort((a,b)=>power(b)-power(a))}
 }
 }while(!cap(G.turn))
 begin()
}
function exits(a,k){
 let res=links[a].filter(b=>G.bridges[key(a,b)]?.open!==false).map(b=>[b,false])
 if(P[a].s==='d'||(P[a].s==='p'&&G.pact?.p.includes(P[a].k)))P.forEach((p,i)=>{if(i!==a&&p.s===P[a].s&&(p.s==='d'||G.pact.p.includes(p.k)))res.push([i,true])})
 return res
}
function moves(u){
 if(!u||u.v===10||u.last===G.r||!G.ap||G.b)return []
 const k=u.k,seen=new Set([u.a]),q=[[u.a,0]],out=[]
 for(let [a,n] of q){
 for(let [j,jump] of exits(a,k)){
 if(seen.has(j))continue
 const p=P[j],foes=at(j).filter(v=>!friend(v.k,k)),pass=p.s==='m'&&p.k!==k&&cap(p.k)&&!ally(p.k,k)&&G.passes[j]!==0
 if(foes.length&&p.s==='d'||at(j).some(v=>ally(v.k,k)&&(![k,v.k].includes(p.k)||v.v===10)))continue
 if(p.s==='p'&&u.v>2)continue
 seen.add(j)
 if(pass||foes.length||space(j,u.v))out.push({j,pass,jump,enemy:foes.length>0})
 if(!pass&&!foes.length&&!jump&&n+1<allow(u.a,k))q.push([j,n+1])
 }
 }
 return out
}
function works(k){
 if(!G.ap)return []
 return Object.entries(G.bridges).filter(([id,b])=>!b.due&&b.lock<=G.r&&id.split('-').some(i=>at(+i).some(u=>u.k===k&&u.v!==10)))
}
function build(id){
 const b=G.bridges[id];G.ap--;b.due=G.r+1
 log(names[G.turn]+'军'+(b.open?'拆桥':'架桥')+' · '+id+'，下回合生效')
}
function march(u,m){
 const {j,pass}=m,k=u.k
 G.ap--;u.last=G.r;G.path=[u.a,j]
 if(pass){
 G.passes[j]=(G.passes[j]??(at(j).length?2:1))-1
 log(names[k]+'军攻关 '+j+(G.passes[j]?'，守军又挡住一回合':'，关口已破'));return
 }
 let enemy=at(j).find(v=>!friend(v.k,k))
 if(enemy){battle(u,j,enemy.k);return}
 u.a=j;land(k,j);log(names[k]+'军'+(m.jump?'换船':'移至')+' · '+j)
}
function land(k,j){
 if(P[j].s==='m'&&P[j].k===k)delete G.passes[j]
 G.grain.forEach((a,i)=>{if(a===j&&!friend(i,k)){G.grain[i]=null;log(names[i]+'国粮仓被毁')}})
}

function pact(a,b,n){
 const leader=power(a)>=power(b)?a:b
 G.pact={p:[a,b],end:G.r+n*9,leader}
 log(names[a]+'、'+names[b]+'缔约 '+n+' 轮，双方港口开放，'+names[leader]+'统领联军')
}
function dissolve(k){
 const t=G.pact,b=pal(k)
 G.pact=null
 if(k!=null){
 let cost=Math.ceil((t.end-G.r)/9),paid=0
 for(let u of army(k).filter(v=>v.v===2).slice(0,cost)){u.k=b;u.last=G.r;paid++}
 log(names[k]+'毁约，割让 '+paid+' 座小城给'+names[b])
 }else log('盟约结束，港口关闭')
 for(let u of G.units.filter(v=>v.v!==10&&at(v.a).some(w=>w.k!==v.k))){
 let spot=P.findIndex((p,j)=>p.k===u.k&&!p.s&&!at(j).some(v=>v.k!==u.k)&&space(j,u.v))
 if(spot>=0)u.a=spot
 }
}
const promiseTo=(a,b)=>G.truce.some(t=>t.p.includes(a)&&t.p.includes(b))
function council(b,n){
 let h=G.h,r=G.ranks
 G.council=false
 if(b!=null){pact(h,b,n);return}
 let ai=r.filter(k=>k!==h)
 if(ai.length>=2)pact(ai.at(-1),ai.at(-2),1)
}
function battle(u,j,k){
 const partner=pal(u.k),combined=partner!=null&&[u.k,partner].includes(P[j].k)
 const sides=[[u,...(combined?at(u.a).filter(w=>w.k===partner&&w.v!==10&&w.last!==G.r):[])],at(j)]
 let count=sides.map(group=>group.reduce((s,x)=>s+(x.hp??x.v),0))
 let deck=shuffle(Array.from({length:48},(_,i)=>({id:i,t:i%3,v:1+Math.floor(i/3)%4})))
 let hands=count.map(n=>deck.splice(0,n))
 let owner=count[0]>=5?(count[1]>=5?roll()%2:0):count[1]>=5?1:-1
 let human=sides.findIndex(arr=>arr.some(v=>v.k===G.h))
 G.b={j,k:[u.k,k],ids:sides.map(arr=>arr.map(x=>x.id)),human,hands,owner,command:cmd[P[j].k],use:false,chosen:[],mode:Math.min(...count)>=3?3:1,step:0,recap:[],last:[]}
 log(names[u.k]+'攻打'+names[k]+' · '+j+'，'+count.join(' 对 '))
 if(promiseTo(u.k,k)){G.truce=G.truce.filter(t=>!(t.p.includes(k)&&t.p.includes(u.k)));log(names[u.k]+'撕毁了口头约定')}
 if(human<0){while(G.b)clash()}
}
function score(a,b){return a.t===b.t?Math.sign(a.v-b.v):(a.t-b.t+3)%3===1?1:-1}
function clash(){
 const b=G.b,h=b.human,hand=b.hands
 let mode=h<0?(Math.min(...hand.map(x=>x.length))>=3?3:1):b.mode
 let used=false
 let rows=hand.map((cards,i)=>{
 let a=i===h?b.chosen.map(id=>cards.find(c=>c.id===id)):shuffle(cards.slice())
 if(mode===3&&i===b.owner&&(i!==h||b.use)){
 let m=a.findIndex(c=>c.t===b.command)
 if(i!==h&&m>=0)[a[1],a[m]]=[a[m],a[1]]
 used=a[1].t===b.command
 }
 return mode===0?a:a.slice(0,mode)
 })
 const result=rows[0].map((c,i)=>rows[1][i]?score(c,rows[1][i]):1)
 const removed=[new Set(),new Set()]
 b.last=[]
 for(let i=0;i<Math.min(...rows.map(a=>a.length));i++){
 let d=result[i],note=d===0?'同点，双方弃牌':names[b.k[d===1?0:1]]+'胜'
 for(let side of [0,1]){
 if(side===0?d>0:d<0)continue
 let shield=used&&b.owner===side&&(i===0||i===2&&result[1]===(side===0?1:-1))
 if(!shield)removed[side].add(rows[side][i].id)
 else note+=' · 指令保牌'
 }
 b.last.push([rows[0][i],rows[1][i],note])
 }
 if(used){log(names[b.k[b.owner]]+'发动'+types[b.command]+'指令');b.owner=-1}
 b.hands=hand.map((a,i)=>a.filter(c=>!removed[i].has(c.id)))
 b.step++;b.chosen=[];b.use=false
 b.mode=Math.min(...b.hands.map(x=>x.length))<3?1:3
 if(b.hands.some(a=>!a.length)){
 let win=b.hands[0].length?0:1
 finish(win,Math.max(1,b.hands[win].length))
 }
}
function finish(win,n){
 const b=G.b,j=b.j,group=b.ids[win].map(unit),loser=b.k[1-win]
 let k=b.k[win],royal=at(j).find(u=>u.v===10)
 if(group.some(u=>u.k!==k)&&G.pact)k=G.pact.leader
 const fought=b.ids.flat()
 G.units=G.units.filter(u=>!fought.includes(u.id)||(win===1&&u.v===10))
 let prizes=n<=3?[2]:n<=6?[5]:n<=8?[5,2]:n<=11?[5,5]:[5,5,2]
 function place(v,near,owner){
 const ok=i=>space(i,v)&&!at(i).some(u=>!friend(owner,u.k))&&P[i].s!=='d'
 let a=[near,...links[near].filter(i=>P[i].k===P[near].k&&!water.hasOwnProperty(key(i,near))),...P.map((p,i)=>p.k===owner&&!p.s?i:-1).filter(i=>i>=0)].find(ok)
 if(a!=null)add(owner,a,v)
 }
 if(royal&&win===1){prizes=[];royal.hp=Math.min(n,10);k=royal.k}
 let msg=names[k]+'军守住了 '+j
 if(win===0){
 msg=names[k]+'军夺取了 '+j
 if(royal){
 let dead=royal.k
 if(G.pact?.p.includes(dead))dissolve()
 G.units=G.units.filter(u=>u.k!==dead);G.grain[dead]=null
 G.taken[k]+=1+G.taken[dead];G.taken[dead]=0
 msg=names[k]+'军攻陷'+names[dead]+'都，获两枚大城'
 for(let i=0;i<2;i++)place(5,cap(k).a,k)
 }
 }
 for(let v of prizes)place(v,j,k)
 land(k,j)
 log(msg+' · 余牌 '+n)
 if(b.human>=0)G.result={msg,last:b.last}
 G.b=null
 if(!cap(G.h)||living().length===1)G.over=cap(G.h)?'天下归一 · 你赢了':'都城失守 · 你已出局'
}
function distances(goal){
 let d=P.map(()=>999),q=[goal];d[goal]=0
 for(let a of q)for(let j of links[a])if(d[j]>d[a]+1){d[j]=d[a]+1;q.push(j)}
 return d
}
function ai(){
 let k=G.turn
 if(!G.ap){end();return}
 let partner=pal(k)
 if(partner!=null&&(living().length===2||G.r>6&&G.r%5===0&&pick(3)===0))dissolve(k)
 let foes=living().filter(x=>!friend(x,k))
 if(!foes.length){end();return}
 let home=distances(cap(k).a),threat=G.units.filter(u=>!friend(k,u.k)&&P[u.a].k===k&&home[u.a]<=3)
 let goals=foes.map(x=>[x,distances(cap(x).a)])
 function dist(a){return Math.min(...goals.map(([x,d])=>d[a]+(promiseTo(k,x)?6:0)))}
 let choices=[]
 for(let [id,b] of works(k)){
 let [l,r]=id.split('-').map(Number)
 if(!b.open)choices.push([26+Math.abs(dist(l)-dist(r)),()=>build(id)])
 else if(P[l].k!==P[r].k&&[l,r].some(a=>at(a).some(u=>!friend(k,u.k)))&&pick(4)===0)choices.push([25,()=>build(id)])
 }
 for(let u of army(k))for(let m of moves(u)){
 let j=m.j,v=at(j).reduce((s,x)=>s+x.v,0)
 let score=10*(dist(u.a)-dist(j))-dist(j)*.35+Math.random()*3+u.v/2
 if(m.enemy)score+=v===10?25:5+u.v-v
 if(G.r<=4){
 if(at(j).some(w=>w.v===10))continue
 if(P[j].k!==k)score-=G.r<3?23:8
 if(m.jump)score-=25
 if(Object.keys(water).some(id=>id.split('-').includes(String(j))))score+=6
 if(home[u.a]<=1&&home[j]>1)score-=10
 }
 if(threat.length&&m.enemy&&P[j].k===k)score+=45
 if(threat.length&&home[j]<home[u.a]&&home[j]<=2)score+=10
 if(P[j].s==='d'&&G.r<4)score-=10
 if(m.pass)score+=3
 if(G.grain.some((a,i)=>a===j&&!friend(k,i)))score+=9
 choices.push([score,()=>march(u,m)])
 }
 choices.sort((a,b)=>b[0]-a[0])
 if(choices.length&&choices[0][0]>-5)choices[0][1]()
 else end()
}
function ink(){
 const d=[]
 for(let a=0;a<P.length;a++){
 let p=P[a]
 for(let j of links[a])if(j>a&&!(key(a,j) in water)){
 let t=P[j]
 d.push('<path d="M'+p.x+' '+p.y+'L'+t.x+' '+t.y+'" stroke="#fcebc8" stroke-width="5" opacity=".8"/><path d="M'+p.x+' '+p.y+'L'+t.x+' '+t.y+'" stroke="'+colors[p.k]+'" stroke-width="2.2" opacity=".81"/>')
 }}
 for(let [i,p] of P.entries()){
 let special={m:'关',p:'港',d:'渡'}[p.s]
 d.push('<g transform="translate('+p.x+' '+p.y+')"><circle r="'+(special?14:10)+'" fill="#faefd4" stroke="'+colors[p.k]+'" stroke-width="2.4"/>'+(special?'<text text-anchor="middle" y="5" fill="#382716" font-size="15" font-weight="bold">'+special+'</text>':'<circle r="4" fill="'+colors[p.k]+'"/>')+'</g>')
 }
 for(let [i,x,y] of [[0,19,13],[1,1122,49],[2,622,454],[3,575,761]]){
 d.push('<g transform="translate('+x+' '+y+')"><rect width="42" height="79" rx="5" fill="'+colors[i]+'" stroke="#ffe6b4" stroke-width="2"/><rect x="4" y="4" width="34" height="71" rx="2" fill="none" stroke="#faeac199"/><text text-anchor="middle" x="21" y="33" fill="#ffefc8" font-size="26" font-family="serif">'+names[i]+'</text><text text-anchor="middle" x="21" y="59" font-size="14" fill="#ffefc8">'+grounds[i]+'</text></g>')
 }
 $('ink').innerHTML=d.join('')
}
function trail(){
 let s=''
 if(G.path){let [a,b]=G.path.map(i=>P[i])
 s='<path class="trail" d="M'+a.x+' '+a.y+' Q'+(a.x+b.x)/2+' '+((a.y+b.y)/2-24)+' '+b.x+' '+b.y+'" fill="none" stroke="#fffada" stroke-width="4" stroke-linecap="round" stroke-dasharray="7 11"/>'
 }
 $('roads').insertAdjacentHTML('beforeend',s)
}
const $=id=>document.getElementById(id),box=$('modal'),storeKey='four-board-1'
let zoom=1,ids=false,popup='',msg='',tick
const btn=(act,label,css='',off=false)=>'<button data-act="'+act+'" class="'+css+'" '+(off?'disabled':'')+'>'+label+'</button>'
function save(){try{localStorage.setItem(storeKey,JSON.stringify(G))}catch{}}
function locate(a){const p=P[a],s=$('stage'),b=$('board');s.scrollLeft=b.clientWidth*p.x/1200-s.clientWidth/2;s.scrollTop=b.clientHeight*p.y/848-s.clientHeight/2}
function board(){
 let me=G.h,targets=options.map(x=>x.j)
 $('teams').innerHTML=names.map((n,k)=>'<div class="team '+(!cap(k)?'out':G.turn===k&&!G.setup?'playing':'')+'"><span class="crest" style="--c:'+colors[k]+'">'+n+'</span><div><b>'+(me===k?'你':ally(me,k)?'盟军':promiseTo(me,k)?'互不侵犯':'电脑')+'</b><small> '+(!cap(k)?'出局':'兵 '+army(k).reduce((s,u)=>s+(u.hp??u.v),0)+' · 都 '+(1+G.taken[k]))+'</small></div></div>').join('')
 $('roads').innerHTML=Object.entries(G.bridges).map(([id,b])=>{let [a,c]=id.split('-').map(i=>P[i]);return '<line x1="'+a.x+'" x2="'+c.x+'" y1="'+a.y+'" y2="'+c.y+'" stroke="'+(b.due?'#ffa41b':b.open?'#58351c':'#a3281f')+'" stroke-width="'+(b.open?7:3)+'" stroke-dasharray="'+(b.due||!b.open?'6 6':'none')+'"/>'+(b.open?'<line x1="'+a.x+'" x2="'+c.x+'" y1="'+a.y+'" y2="'+c.y+'" stroke="#ffe89b" stroke-width="5" stroke-dasharray="3 3"/>':'')}).join('')
 $('pieces').innerHTML=P.map((p,a)=>{
 let stack=at(a),m=options.find(i=>i.j===a),active=m||G.setup&&selected!=null&&canSet(a),grain=G.grain.indexOf(a)
 return '<div data-node="'+a+'" class="pin '+(active?'dest ':'')+(m?.enemy?'hit':'')+'" style="left:'+p.x/12+'%;top:'+p.y/8.48+'%" title="'+names[p.k]+' · '+a+' '+({p:'港口',d:'码头',m:'山关'}[p.s]||'')+'">'+(grain>=0?'<span class="grain" style="'+(stack.length?'position:absolute;bottom:90%':'')+'">粮</span>':'')+
 stack.map((u,i)=>'<button data-unit="'+u.id+'" aria-label="'+names[u.k]+(u.v===10?'都城':'军 '+u.v)+' 据点 '+a+'" class="piece '+(u.v===10?'cap ':'')+(u.k===me?'own ':'')+(u.last===G.r?'spent ':'')+(selected===u.id?'focus':'')+'" style="--c:'+colors[u.k]+';left:calc(50% - 1.4cqw + '+(i-(stack.length-1)/2)*1.65+'cqw);z-index:'+(i+1)+'">'+(u.v===10?names[u.k]+'<em>'+(u.hp??10)+'</em>':u.v)+'</button>').join('')+
 (active&&!stack.length?'<button class="dot" aria-label="前往 '+a+'">'+(m?.pass?'关':m?.jump?'舟':'＋')+'</button>':'')+
 (ids||active||p.s==='m'&&G.passes[a]===0?'<span class="id">'+a+(G.passes[a]===0?' 破':'')+'</span>':'')+'</div>'
 }).join('')
}
function canSet(a){
 let u=unit(selected),p=P[a]
 if(!u||p.k!==G.h||a===u.a||p.s==='d'||G.grain.includes(a)||p.s==='p'&&u.v>2)return false
 return !at(a).length
}
function orders(){
 const k=G.h,u=unit(selected),human=G.turn===k
 let status=G.setup?'开局布阵':G.over||('第 '+G.r+' 回合 · '+names[G.turn]+'国')
 let html='<h2>'+status+'</h2>'
 if(G.setup)html+='<small>选择你的国家，另外三国由电脑执掌。</small><div class="row">'+names.map((n,i)=>btn('country'+i,n,i===k?'on':'')).join('')+'</div><p>可以直接开局，也可以拖动本国棋子调整位置。方印是都城，开局后不能移动。先护住都城，抢占桥头，第五回合再谈结盟。</p>'+btn('start','掷骰开局 →','go')
 else if(G.over)html+=btn('new','再来一局','go')
 else{
 html+='<div class="row space"><b class="warm">'+('●'.repeat(G.ap)+'○'.repeat(3-G.ap))+'　'+G.ap+' / 3 AP</b><small>'+({'r':'本土走三步',b:'境外走三步',g:'粮仓补兵，休整一回合','.':'普通行军 · 两步'}[tile()])+'</small></div>'
 if(human)html+='<p>'+(G.ap?(u?'已选 '+u.a+' 号据点 · '+u.v+' 兵，亮圈可走，红圈交战。':'拖动带金杠的棋子，或点选部队再点亮圈。'):'本回合已无行动点。')+'</p>'+btn('end','结束回合 →','go')
 else html+='<small>电脑正在行动…</small>'
 if(human&&works(k).length)html+='<div class="line">河岸工事 · 1 AP</div>'+works(k).map(([id,b])=>btn('bridge'+id,(b.open?'拆桥 ':'架桥 ')+id)).join('')
 let t=G.pact
 html+='<div class="line">'+(t?t.p.map(i=>names[i]).join('、')+'结盟 · 还剩 '+(t.end-G.r)+' 回合':G.r<5?'第五回合开放结盟':'暂无盟约')+'</div>'
 if(human&&pal(k)!=null)html+=btn('betray','毁约 · 赔 '+Math.ceil((t.end-G.r)/9)+' 座小城','bad')
 if(human&&G.r>=5&&t&&!t.p.includes(k))for(let x of living().filter(x=>x!==k&&!t.p.includes(x)&&!promiseTo(k,x)))html+=btn('promise'+x,'与'+names[x]+'口头约定互不侵犯')
 if(human&&pal(k)!=null)html+='<small>盟军在本土同点合兵，胜后由'+names[G.pact.leader]+'国统领。双方港口现已开放。</small>';if(G.truce.some(t=>t.p.includes(k)))html+='<small>口头约定不强制执行，违背也不赔城。</small>'
 }
 if(msg)html+='<span class="warm">'+msg+'</span>'
 if(u)html+='<div class="row">'+at(u.a).filter(v=>v.k===k).map(v=>btn('choose'+v.id,v.v+' 兵',v.id===selected?'on':'')).join('')+btn('clear','取消')+'</div>'
 $('orders').innerHTML=html
 $('log').innerHTML=G.log.map(x=>'<div>'+x+'</div>').join('')||'<small>攻下其余三国都城。桥头红虚线代表断桥，金色横木代表可以通行。</small>'
}
const face=c=>types[c.t]+c.v
function card(c,i,command=false){
 let n=G.b.chosen.indexOf(c.id)
 return '<button class="card '+(n>=0||command&&G.b.use?'selected':'')+'" data-order="'+(command?'令':n+1)+'" style="--pos:'+([0,100,50][c.t])+'% '+(command?'100':'0')+'%" '+(command?'data-act="command"':'data-card="'+c.id+'"')+' aria-label="'+(command?types[c.t]+'指令':face(c)+' 第'+(i+1)+'张')+'">'+(command?'':'<i>'+c.v+'</i>')+'<strong>'+types[c.t]+(command?'令':'')+'</strong></button>'
}
const report=last=>'<div class="recap">'+last.map(([a,b,n])=>'<div>'+face(a)+'　对　'+face(b)+'　'+n+'</div>').join('')+'</div>'
function fightUI(){
 let b=G.b,i=b.human,my=b.hands[i],other=b.hands[1-i],n=b.mode||my.length,can3=Math.min(my.length,other.length)>=3
 let first=b.k[0],second=b.k[1]
 let s='<div class="row space"><h2>'+names[first]+' 攻 · '+names[second]+' 守</h2><span>'+grounds[P[b.j].k]+'　'+b.j+' 号据点</span></div>'+report(b.last)
 s+='<p>你有 '+my.length+' 张，敌方 '+other.length+' 张（'+new Set(other.map(c=>c.t)).size+' 种）。进攻克治疗，治疗克防御，防御克进攻。</p>'
 s+='<div class="row">'+[1,3,0].map((m,j)=>btn('mode'+m,['单张','三张','全出'][j],m===b.mode?'on':'',m===3&&!can3)).join('')+'</div>'
 if(b.owner>=0&&can3)s+='<div class="row">'+(b.owner===i?card({t:b.command,id:-1},0,true):'')+'<div style="flex:1">'+(b.owner===i?'你获得':'敌方获得')+types[b.command]+'指令。'+(b.owner===i?'点令牌启用，':'')+'仅三张模式生效，第二张须为'+types[b.command]+'牌。保护第一张，中间获胜再保第三张。</div></div>'
 s+='<div class="hand">'+my.map((c,j)=>card(c,j)).join('')+'</div><div class="rack" id="rack">'+(b.chosen.map(id=>face(my.find(c=>c.id===id))).join(' → ')||'拖到这里，或按顺序点牌')+'　'+b.chosen.length+' / '+n+'</div>'
 s+='<div class="row">'+btn('play','双方亮牌','go',b.chosen.length!==n||b.use&&(b.mode!==3||my.find(c=>c.id===b.chosen[1])?.t!==b.command))+btn('undo','重选')+btn('auto','自动打完这场')+'</div>'
 return s
}
function modal(){
 let s=''
 if(popup==='help')s='<h2>四国行军录</h2><p>攻下其他三座都城即可获胜。金杠标记己方棋子。点「看原画」可以对照手绘路线。</p><p>掷骰定先手，顺时针轮流行动。每回合 3 点，每枚棋走一次，每次最多两步，遇敌停下。按规则书回合表循环，红格本土、蓝格境外可走三步。绿格不行动，粮仓优先补小城，失守就无法再补兵。</p><p>河岸有部队才能花 1 点架桥或拆桥，下回合生效，生效当回合不能反向施工。山关要先攻一回合，有守兵再多一回合。码头间可换船，码头不交战。结盟双方的港口对各国开放，小城可通行。换船后停步。</p><p>第五回合起可签一份正式盟约。每轮九回合。盟军不能互攻，可在双方领土同点合兵，由签约时较强一方接收联合战果。背叛每剩一轮赔一座小城，不足时交出现有小城。其余两国可口头约定互不侵犯。</p><p>都城、大城、小城分别出 10、5、2 张牌。至少五兵有资格拿指令，双方都够则掷骰决定。蜀唐防御、燕治疗、宋进攻。指令每场只能用一次。胜牌留下，败牌弃掉，同类比点数。</p><h3>网页对局的约定</h3><p>采用预设阵形，开局可换位。电脑前四回合守家、争桥，暂不攻都。结盟顺序按兵力显示，玩家先选，放弃后电脑自行缔约。电脑接受你的出牌张数，不限时。48 张兵牌按三类、各 1–4 点等量洗牌，角标为本局点数。同点双弃，双方耗尽则守方以一兵守住。三类指令都按规则书的治疗示例保护侧翼。都城守军按余牌续战。俘获都城接收其战果并获两枚大城，超出堆叠上限的部队就近安置。</p>'+btn('close','回到棋盘','go')
 else if(popup==='new')s='<h2>重新布阵？</h2><p>这会替换当前浏览器中的棋局。</p>'+btn('restart','新对局','go')+' '+btn('close','继续当前对局')
 else if(popup==='betray')s='<h2>与'+names[pal(G.h)]+'决裂？</h2><p>按剩余盟期交出 '+Math.min(army(G.h).filter(u=>u.v===2).length,Math.ceil((G.pact.end-G.r)/9))+' 座小城，双方港口关闭。</p>'+btn('break','确认毁约','bad')+' '+btn('close','维持盟约')
 else if(G.result)s='<h2>'+G.result.msg+'</h2><p>最后一轮 · 攻方在左，守方在右</p>'+report(G.result.last)+'<p>'+btn('continue','返回棋盘','go')+'</p>'
 else if(G.b)s=fightUI()
 else if(G.council&&!G.over)s='<h2>会盟 · 第 '+G.r+' 回合</h2><p>盟军可以合兵，敌人也能使用你们的港口。每剩一轮，毁约就要赔一座小城。</p><label>盟期　<select id="term"><option value="1">一轮 · 9 回合</option><option value="2">两轮 · 18 回合</option><option value="3">三轮 · 27 回合</option></select></label>'+G.ranks.filter(k=>k!==G.h).map(k=>'<div class="row space">'+names[k]+' · '+power(k)+' 兵'+btn('ally'+k,'与'+names[k]+'结盟','go')+'</div>').join('')+btn('skip','放弃，交由电脑结盟')
 if(s){box.innerHTML=s;if(!box.open)box.showModal()}else if(box.open)box.close()
}
function draw(){
 clearTimeout(timer);save();board();trail();orders();modal();boardLanguage()
 if(!box.open&&!G.setup&&!G.over&&G.turn!==G.h)timer=setTimeout(()=>{ai();draw()},460)
}

function clear(){selected=null;options=[];msg=''}
function select(id){
 if(!G.setup&&(G.turn!==G.h||G.over))return
 let u=unit(id)
 if(!u||u.k!==G.h)return
 clear()
 selected=id;options=G.setup?[]:moves(u)
 if(!G.setup&&!options.length)msg=u.v===10?'都城不可移动':u.last===G.r?'这支部队已经行动过了':'当前没有可走的路线'
}
function drop(a){
 let u=unit(selected),m=options.find(x=>x.j===a)
 if(!u)return
 if(G.setup&&canSet(a)){u.a=a;clear()}
 else if(!G.setup&&m){march(u,m);clear()}
 else if(u.a!==a)msg='这里走不到，请选亮圈。'
}
function choose(id){
 let b=G.b,n=b.mode||b.hands[b.human].length
 if(b.chosen.includes(id))b.chosen=b.chosen.filter(x=>x!==id)
 else if(b.chosen.length<n)b.chosen.push(id)
 else if(n===1)b.chosen=[id]
}
function act(a){
 msg=''
 if(a==='new'||a==='help'||a==='betray')popup=a
 else if(a==='close')popup=''
 else if(a==='restart'||a.startsWith('country')){popup='';clear();fresh(a==='restart'?G.h:+a.slice(7));G.turn=G.h;locate(cap(G.h).a)}
 else if(a==='start'){clear();start()}
 else if(a==='end'&&G.turn===G.h)end()
 else if(a==='clear')clear()
 else if(a.startsWith('bridge')){clear();build(a.slice(6))}
 else if(a.startsWith('choose'))select(+a.slice(6))
 else if(a==='break'){popup='';clear();dissolve(G.h)}
 else if(a.startsWith('promise')){let k=+a.slice(7);G.truce.push({p:[G.h,k],end:G.r+9});log('与'+names[k]+'约定九回合互不侵犯')}
 else if(a==='skip')council(null)
 else if(a.startsWith('ally'))council(+a.slice(4),+$('term').value)
 else if(a==='continue')G.result=null
 else if(a.startsWith('mode')){G.b.mode=+a.slice(4);G.b.chosen=[];G.b.use=false}
 else if(a==='command'&&G.b.owner===G.b.human){
 if(Math.min(...G.b.hands.map(x=>x.length))<3){msg='兵牌不足';return}
 G.b.use=!G.b.use;if(G.b.mode!==3){G.b.mode=3;G.b.chosen=[]}
 }
 else if(a==='undo')G.b.chosen=[]
 else if(a==='play')clash()
 else if(a==='auto'){let b=G.b;while(G.b){b.mode=1;b.use=false;b.chosen=[b.hands[b.human][0].id];clash()}}
 else if(a==='art')$('art').textContent=$('board').classList.toggle('original')?'看沙盘':'看原画'
 else if(a==='ids')ids=!ids
 else if(a==='home'){if(zoom===1){zoom=2;applyZoom()}locate(cap(G.h)?.a??offsets[G.h])}
 else if(a==='plus'||a==='minus'){
 let stage=$('stage'),b=$('board'),x=(stage.scrollLeft+stage.clientWidth/2)/b.clientWidth,y=(stage.scrollTop+stage.clientHeight/2)/b.clientHeight
 zoom=Math.max(1,Math.min(3,zoom+(a==='plus'?.35:-.35)))
 applyZoom()
 stage.scrollLeft=x*b.clientWidth-stage.clientWidth/2;stage.scrollTop=y*b.clientHeight-stage.clientHeight/2
 }
 draw()
}
let ignore=0
document.addEventListener('click',e=>{
 if(e.detail&&performance.now()<ignore&&e.target.closest("[data-card],[data-node]"))return
 let a=e.target.closest('[data-act]'),c=e.target.closest('[data-card]'),p=e.target.closest('[data-node]'),u=e.target.closest('[data-unit]')
 if(a){act(a.dataset.act);return}
 if(c){choose(+c.dataset.card);draw();return}
 if(!p||G.over)return
 let j=+p.dataset.node
 if(selected!=null&&(G.setup?canSet(j):options.some(m=>m.j===j)))drop(j)
 else if(u)select(+u.dataset.unit)
 else if(selected!=null)drop(j)
 draw()
})
document.addEventListener('pointerdown',e=>{
 if(drag||e.button!==0||popup||G.over)return
 let b=e.target.closest('[data-card],[data-unit]')
 if(!b)return
 if(b.dataset.unit){
 let u=unit(+b.dataset.unit)
 if(u.k!==G.h||!G.setup&&(G.turn!==G.h||u.v===10)||b.closest('.dest'))return
 }
 drag={b,x:e.clientX,y:e.clientY,id:e.pointerId}
 b.setPointerCapture(e.pointerId)
})
function nearest(x,y){
 let rect=$('board').getBoundingClientRect(),a=null,best=Math.max(24,rect.width*.03)
 for(let i=0;i<P.length;i++){
 if(!(G.setup?canSet(i):options.some(m=>m.j===i)))continue
 let d=Math.hypot(x-rect.left-P[i].x*rect.width/1200,y-rect.top-P[i].y*rect.height/848)
 if(d<best){a=i;best=d}
 }
 return a
}
document.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 let b=drag.b,x=e.clientX,y=e.clientY
 if(!drag.g){
 if(Math.hypot(x-drag.x,y-drag.y)<5)return
 let g=drag.g=b.cloneNode(true);g.id='ghost';g.removeAttribute('data-unit');g.removeAttribute('data-card');(G.b?box:document.body).append(g)
 if(b.dataset.unit){select(+b.dataset.unit)
 document.querySelectorAll('[data-node]').forEach(p=>{let a=+p.dataset.node,m=options.find(q=>q.j===a);p.classList.toggle('dest',G.setup?canSet(a):!!m);p.classList.toggle('hit',!!m?.enemy)})
 }
 }
 Object.assign(drag.g.style,{left:x+'px',top:y+'px'})
 document.querySelector('.over')?.classList.remove('over')
 if(G.b)document.elementFromPoint(x,y)?.closest('#rack')?.classList.add('over')
 else{
 let stage=$('stage'),r=stage.getBoundingClientRect()
 if(x<r.left+24)stage.scrollLeft-=10;if(x>r.right-24)stage.scrollLeft+=10
 if(y<r.top+24)stage.scrollTop-=10;if(y>r.bottom-24)stage.scrollTop+=10
 document.querySelector('[data-node="'+nearest(x,y)+'"]')?.classList.add('over')
 }
})
function release(e){
 if(!drag||drag.id!==e.pointerId)return
 let {g,b}=drag;drag=null
 if(!g)return
 g.remove();ignore=performance.now()+110
 if(e.type==='pointerup'){
 if(G.b){if(document.elementFromPoint(e.clientX,e.clientY)?.closest('#rack'))choose(+b.dataset.card)}
 else {let a=nearest(e.clientX,e.clientY);if(a!=null)drop(a)}
 }
 draw()
}
document.addEventListener('pointerup',release);document.addEventListener('pointercancel',release)
box.oncancel=e=>{e.preventDefault();if(popup)act('close');else if(G.result)act('continue')}
try{G=JSON.parse(localStorage.getItem(storeKey))}catch{}
ink();if(!G)fresh(0)
draw()
function applyZoom(){
 $('stage').classList.toggle('zoomed',zoom>1)
 $('board').style.width=(zoom*100)+'%'
}
const fitButton=document.createElement('button')
fitButton.textContent=new URLSearchParams(location.search).get('lang')==='en'?'Fit':'全图'
fitButton.onclick=()=>{zoom=1;applyZoom();$('stage').scrollTo(0,0)}
document.querySelector('[data-act=minus]').before(fitButton)
let available=self===parent?innerHeight:Math.min(innerHeight,800)
function fit(){
 const stage=$('stage'), tools=document.querySelector('.tools')
 const overhead=stage.getBoundingClientRect().top+scrollY+tools.offsetHeight+36
 const width=Math.floor(Math.max(160,available-overhead)*1200/848)
 stage.style.setProperty('--fit',width+'px')
}
window.addEventListener('message',e=>{
 if(e.source===parent&&e.origin===location.origin&&Number.isFinite(e.data?.availableHeight)){available=e.data.availableHeight;fit()}
})
window.addEventListener('resize',()=>{if(parent===self)available=innerHeight;fit()})
const sizeWatch=new ResizeObserver(fit)
for(const el of document.querySelectorAll('.teams,header,.tools'))sizeWatch.observe(el)
fit();applyZoom()