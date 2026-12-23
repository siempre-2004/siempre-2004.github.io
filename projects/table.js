const galleryPage=()=>{
 const top=document.querySelector('.case-top')
 if(!top||document.getElementById('tabletop'))return
 const en=document.documentElement.lang.startsWith('en'), t=(a,b)=>en?b:a
 const el=(tag,cls,html)=>{let node=document.createElement(tag);node.className=cls;node.innerHTML=html;return node}
 top.querySelector('h1').innerHTML=t('四国 <i>Four Kingdoms</i>','Four Kingdoms <i>四国</i>')
 top.querySelector('.case-summary').textContent=t('你守一国，另外三国由电脑执掌。拖动棋子布阵，掷骰开局。','Choose a kingdom, drag your pieces into place and roll to begin. The other three seats are played by the computer.')
 const table=el('div','wrap table-area','<iframe id="campaign" title="四国 · 手绘棋盘 Four Kingdoms" src="./war/index.html?inline=6&lang='+(en?'en':'zh')+'" allow="fullscreen"></iframe>')
 table.id='tabletop'
 top.after(table)
 const frame=table.firstElementChild
 const sizeBoard=()=>frame.contentWindow?.postMessage({availableHeight:Math.floor(window.visualViewport?.height||innerHeight)},location.origin)
 frame.onload=sizeBoard
 const watch=new ResizeObserver(()=>{if(frame.isConnected)sizeBoard();else watch.disconnect()})
 watch.observe(document.documentElement)
 window.addEventListener('resize',sizeBoard,{signal:(window.boardWatch?.abort(),window.boardWatch=new AbortController()).signal})
 frame.addEventListener('load',()=>{if(location.hash==='#tabletop')table.scrollIntoView({block:'start'})})
 let bar=el('div','table-bar','<button type="button" id="learn">'+t('第一次玩？试试两回合渡河','Learn to cross the river')+' ↓</button><button id="widen" type="button">'+t('放大棋盘','Expand board')+' ⤢</button>')
 table.append(bar)
 const expand=bar.lastElementChild
 const resize=()=>{sizeBoard();const wide=document.fullscreenElement===table||table.classList.contains('wide');expand.textContent=wide?t('收起棋盘','Collapse board'):t('放大棋盘 ⤢','Expand board ⤢')}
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
 const photo=document.querySelector('#reflection')
 const photograph=photo.querySelector('img')
 photograph.width=442;photograph.height=438
 const caption=photo.querySelector('figcaption')
 caption.textContent=t('试玩现场 · 手绘棋盘与木制棋子','A playtest with the hand-drawn board and wooden pieces.')
 if(!en){
 for(const [id,title] of Object.entries({overview:'At the table',system:'Crossing the river',iteration:'Open ports, open borders',reflection:'Playtest notes'})){
 const head=document.querySelector('#'+id+' h2')||document.querySelector('#'+id+' .case-intro')
 if(head)head.before(el('div','english-line',title))
 }
 const cards=document.querySelector('.hand-study h3')
 cards.before(el('div','english-line','The middle card'))
 caption.append(el('span','photo-en','Four Kingdoms · Playtest'))
 }else{
 const replace=(sel,text)=>{const e=document.querySelector(sel);if(e)e.textContent=text}
 replace('#overview .case-intro','Each player defends a capital. To win, take the other three. But when you send troops across the river, who stays behind to guard your own city?')
 replace('#system h2','How do you cross a river?')
 replace('#reflection h2','What the board revealed')
 replace('#reflection .case-lead','In interviews, asking whether players wanted an ally told me very little. Putting the pieces back on the board helped. A player who needed help defending a riverbank could now count how few moves separated an enemy port from their capital.')
 const texts=[['Take the bank','You have three actions per turn. Move a unit to the bank, then spend another action to build a bridge. It opens next turn, giving your opponent time to respond.'],['Stop and fight','Attack beats Heal, Heal beats Defense, and Defense beats Attack. Compare numbers only when the types match. Winners keep their cards.'],['Who gets through?','Allies can combine forces at home, but their ports open to everyone. Check the distance to your capital before signing.'],['A price for joining','In early tests, allies exchanged city tokens and had to wait until after the first turn to sign. We wanted to give the other players time to react.'],['Four turns to watch','We moved the first treaty to turn five. By then, you could see who was massing troops along the river and who had left a gap at home.'],['The cost of leaving','Break the treaty and you owe your ally one small city per round left. Walk away from a verbal truce and you owe nothing.']]
 document.querySelectorAll('#system .case-card,#iteration .case-card').forEach((item,i)=>{item.querySelector('h3').textContent=texts[i][0];item.querySelector('p').textContent=texts[i][1]})
 replace('.case-sidebar a[href="#system"]','01 · Crossing the river')
 replace('.case-sidebar a[href="#reflection"]','03 · Playtest notes')
 }
 if(location.hash==='#tabletop')table.scrollIntoView()
}
window.addEventListener('message',event=>{
 const frame=document.getElementById('campaign')
 if(!frame||frame.contentWindow!==event.source||event.origin!==location.origin)return
 if(event.data?.changeBoardLanguage&&['en','zh'].includes(event.data.changeBoardLanguage)){
 document.getElementById('case-language').click()
 return
}
 const h=event.data?.boardHeight
 if(Number.isFinite(h)&&h>200&&h<4000)frame.style.height=Math.ceil(h)+'px'
})
window.addEventListener('portfolio-language',galleryPage)
document.addEventListener('DOMContentLoaded',galleryPage)