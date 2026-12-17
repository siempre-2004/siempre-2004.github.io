const galleryPage=()=>{
 const top=document.querySelector('.case-top')
 if(!top||document.getElementById('tabletop'))return
 const en=document.documentElement.lang.startsWith('en'), t=(a,b)=>en?b:a
 const el=(tag,cls,html)=>{let node=document.createElement(tag);node.className=cls;node.innerHTML=html;return node}
 top.querySelector('h1').innerHTML=t('四国 <i>Four Kingdoms</i>','Four Kingdoms <i>四国</i>')
 top.querySelector('.case-summary').textContent=t('你守一国，另外三国由电脑执掌。拖动棋子布阵，掷骰开局。','Choose a kingdom, drag your pieces into place and roll to begin. The other three seats are played by the computer. Board in Chinese.')
 const table=el('div','wrap table-area','<iframe id="campaign" title="四国 · 手绘棋盘 Four Kingdoms" src="./war/index.html?inline=3" allow="fullscreen"></iframe>')
 table.id='tabletop'
 top.after(table)
 const frame=table.firstElementChild
 let bar=el('div','table-bar','<button type="button" id="learn">'+t('第一次玩？试试两回合渡河','Learn to cross the river')+' ↓</button><button id="widen" type="button">'+t('放大棋盘','Expand board')+' ⤢</button>')
 table.append(bar)
 const expand=bar.lastElementChild
 const resize=()=>{const wide=document.fullscreenElement===table||table.classList.contains('wide');expand.textContent=wide?t('收起棋盘','Collapse board'):t('放大棋盘 ⤢','Expand board ⤢')}
 const fallback=()=>{table.classList.toggle('wide');resize()}
 expand.onclick=()=>{if(document.fullscreenElement===table)document.exitFullscreen();else if(table.requestFullscreen)table.requestFullscreen().catch(fallback);else fallback()}
 document.onfullscreenchange=resize
 const tut=document.getElementById('ford')
 if(tut){
 let fold=el('details','lesson','<summary>'+t('渡河练习','Crossing tutorial')+'</summary>')
 table.append(fold);fold.append(tut)
 bar.firstElementChild.onclick=()=>{fold.open=!fold.open;if(fold.open)fold.scrollIntoView({block:'start',behavior:'smooth'})}
 if(location.hash==='#ford'){fold.open=true;fold.scrollIntoView()}
 }
 const archive=(section,label)=>{
 let gallery=section.querySelector('.case-gallery')
 if(!gallery)return
 const det=el('details','paper-file','<summary>'+label+'</summary>')
 gallery.before(det);det.append(gallery)
 return gallery
 }
 const system=document.getElementById('system'),iteration=document.getElementById('iteration')
 const old=archive(system,t('翻看手绘棋盘和六张原牌','See the original board and six cards'))
 const hero=document.querySelector('.case-hero')
 if(hero)hero.hidden=true
 archive(iteration,t('查看三份原始记录 · 卡牌、问卷与路线','Open the three original design sheets'))
 iteration.querySelector('h2').textContent=t('开港以后，谁先过河？','Who crosses first when the ports open?')
 iteration.querySelector('.case-lead').textContent=t('原想让盟军走条近路，试玩时却发现，离港口最近的可能是敌军。于是，签约前还得往自家都城的方向看一眼。','The shortcut was meant for allies. But the nearest army might be an enemy. Before signing, take a look at the road back to your capital.')
 const story=el('div','hand-study','<div class="fan" aria-hidden="true"><i></i><i></i><i></i></div><div><h3>'+t('为什么把治疗牌放在中间？','Why put Heal in the middle?')+'</h3><p>'+t('有人觉得治疗指令太强，也有人一局下来都没等到合适的机会。现在，三张牌里只有中间那张能触发指令。','Some players found the Heal command too strong. Others rarely got to use it. In the revised game, the middle card determines whether a command takes effect.')+'</p><p>'+t('假如你有治疗指令，第二张放治疗，第一张就保住了。要是治疗还赢了这一手，第三张也能留下。','Play Heal in the middle with its command to save the first card. Win the middle duel and you keep the last one, too.')+'</p></div>')
 iteration.querySelector('details').before(story)
 const side=document.querySelector('.case-sidebar nav')
 side.querySelector('[href="#iteration"]').textContent='02 · '+iteration.querySelector('h2').textContent
 const up=el('a','',t('回到棋盘 ↑','Back to the board ↑'));up.href='#tabletop';side.prepend(up)
 document.querySelector('.case-resources h2').textContent=t('项目资料','Project archive')
 if(location.hash==='#tabletop')table.scrollIntoView()
}
window.addEventListener('message',event=>{
 const frame=document.getElementById('campaign')
 if(!frame||frame.contentWindow!==event.source||event.origin!==location.origin)return
 const h=event.data?.boardHeight
 if(Number.isFinite(h)&&h>200&&h<4000)frame.style.height=Math.ceil(h)+'px'
})
window.addEventListener('portfolio-language',galleryPage)
document.addEventListener('DOMContentLoaded',galleryPage)