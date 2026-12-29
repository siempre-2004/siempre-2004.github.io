// Cabinet study based on the four locations in the recorded playthrough.
(() => {
  'use strict';
  const notes=[
    [4,1,'The gramophone survived the fire. I found it in the ashes.','大火过后，我在灰烬里找到了那台留声机。'],
    [3,4,'I became a psychiatrist. I mistook being admired for being worth something.','我当上了精神科医生。别人敬重我，我就以为自己活得很有价值。'],
    [2,4,'I married into a life I used to envy. It looked complete from the outside.','我结了婚，过上了从前羡慕的生活。在外人看来，这个家什么都不缺。'],
    [1,2,'I kept working harder. Then the fire took the house and everyone in it.','我一个劲地工作。后来一场火烧没了房子，也带走了住在里面的人。']
  ];
  let step=0,open=-1,wrong=false,ctx,signal,playing=false,letterShown=false;
  function stop(){
    if(ctx){ctx.close().catch(()=>{});ctx=null}
    clearTimeout(signal);playing=false
  }
  window.addEventListener('pagehide',stop);
  window.addEventListener('portfolio-language',({detail:{lang}})=>{
    const cover=document.querySelector('.echo-cover');
    if(!cover)return;
    stop();
    const zh=lang==='zh',t=(en,cn)=>zh?cn:en;
    const section=document.createElement('section');
    section.className='narrative-play archive-play';section.id='cabinet';
    section.setAttribute('aria-labelledby','drawer-title');
    section.innerHTML=`
      <div class="story-head"><span>${t('The story cabinet   /   Web adaptation','故事柜   /   网页改编')}</span>
        <button type="button" class="restart">${t('Start over','重新开始')} ↺</button></div>
      <div class="archive-split">
        <div class="archive-desk">
          <h2 id="drawer-title">${t('Which drawer comes next?','这封信指向哪个抽屉？')}</h2>
          <p class="play-instruction">${t('Count from the top left. Open a drawer to read the next fragment.','从左上角开始数。按信里的列和行拉开抽屉，读下一段回忆。')}</p>
          <div class="archive-paper"><span class="archive-index"></span><p></p><strong></strong></div>
          <div class="player-response" role="status" aria-live="polite"></div>
          <button class="needle" type="button" hidden></button>
        </div>
        <div class="archive-cabinet">
          <div class="cabinet-grid" role="group" aria-label="${t('Four rows of four drawers','四行四列的故事柜')}"></div>
        </div>
      </div>
      <div class="story-after"><p>${t('I rewrote a memory about the gramophone so it would also tell you where to look. These four short notes follow the coordinates shown in the gameplay footage.','我在写留声机的回忆时，把下一个抽屉的位置也写进了信里。这里节选了四段，文字做了缩写，坐标沿用实机演示里的顺序。')}</p><a href="#work">${t('Read the drafts','读信件原稿')} ↓</a></div>`;
    cover.after(section);
    const q=s=>section.querySelector(s);
    const grid=q('.cabinet-grid'),response=q('.player-response'),listen=q('.needle');
    const coords=(c,r)=>t('Column '+c+'   ·   Row '+r,'第 '+c+' 列　·　第 '+r+' 行');
    const nodes=Array.from({length:16},(_,i)=>{
      const b=document.createElement('button');
      b.type='button';b.className='drawer';
      b.setAttribute('aria-label',coords(i%4+1,1+(i>>2)));
      b.style.setProperty('--wood-y',(i*173%319)+'px');
      b.style.setProperty('--tone',String(0.89+(i*7%9)*.022));
      b.innerHTML='<span class="drawer-inside"></span><span class="drawer-front"><span class="drawer-pull"></span></span>';
      b.onclick=()=>choose(i);
      b.onkeydown=e=>{
        const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[e.key];
        if(delta){e.preventDefault();e.stopPropagation();nodes[i+delta]?.focus()}
        if(e.key.toLowerCase()==='e'){e.preventDefault();if(!e.repeat)b.click()}
      };
      grid.append(b);return b
    });
    grid.onpointermove=e=>{
      const r=grid.getBoundingClientRect();
      grid.style.setProperty('--lampX',100*(e.clientX-r.left)/r.width+'%');
      grid.style.setProperty('--lampY',100*(e.clientY-r.top)/r.height+'%')
    };
    function choose(i){
      if(step===4)return;
      const [c,r]=notes[step];
      open=i;wrong=i!==4*(r-1)+c-1;
      if(!wrong)step++;
      update();
    }
    function update(){
      const end=step===4,note=notes[step];
      nodes.forEach((b,i)=>{
        const hit=notes.slice(0,step).some(([c,r])=>4*(r-1)+c-1===i);
        b.classList.toggle('open',open===i);
        b.classList.toggle('found',hit);
        b.setAttribute('aria-expanded',String(open===i));
        b.setAttribute('aria-disabled',String(end));
      });
      q('.archive-index').textContent=t('Letters   /   ','信件   /   ')+'0'+Math.min(step+1,4)+'   —   04';
      q('.archive-paper p').textContent=end?t('Do you remember the birthday? The record keeps playing the same pattern.','记得那个生日吗？唱片转了一圈，又响起了那串声音。'):note[zh?3:2];
      q('.archive-paper strong').textContent=end?'08 / 11':coords(...note);
      response.textContent=end?t('All four found. Try one digit in Morse.','四封信都找到了。听听生日里的一位数字。'):
        wrong?coords(open%4+1,1+(open>>2))+t(' — check the letter again.','，再看一眼信上的位置。'):
        step?t('Found it. Read the next note.','找到了。看看下一封。'):t('Select a handle, or use the arrows and E.','点击把手，或用方向键选择后按 E。');
      listen.hidden=!end;
      listen.textContent=letterShown?t('Play again   ·   — — — · ·   =   8','再听一次　— — — · ·　＝　8'):t('▶  Play a Morse sample','▶  听一段摩斯码');
      q('.archive-paper').classList.toggle('leaf-b',step%2===1)
    }
    listen.onclick=async()=>{
      if(playing)return;
      playing=true;
      const reveal=()=>{
        playing=false;letterShown=true;
        listen.textContent=t('Play again   ·   — — — · ·   =   8','再听一次　— — — · ·　＝　8');
        response.textContent=t('Three long tones and two short ones make 8.','三长两短，数字 8。')
      };
      try{
        const ac=ctx??=new (window.AudioContext||window.webkitAudioContext)();
        await ac.resume();if(ctx!==ac||!section.isConnected||step!==4)return;
        let at=ac.currentTime+.045;
        listen.textContent='—   —   —   ·   ·';
        for(const len of [3,3,3,1,1]){
          const osc=ac.createOscillator(),amp=ac.createGain(),until=at+.116*len;
          osc.frequency.value=540;osc.connect(amp).connect(ac.destination);
          amp.gain.setValueAtTime(0,at);amp.gain.linearRampToValueAtTime(.07,at+.007);
          amp.gain.setValueAtTime(.07,until-.009);amp.gain.linearRampToValueAtTime(0,until);
          osc.start(at);osc.stop(until+.01);at=until+.116
        }
        signal=setTimeout(reveal,1000*(at-ac.currentTime));
      }catch{reveal()}
    };
    q('.restart').onclick=()=>{stop();step=0;open=-1;wrong=letterShown=false;update()};
    update();
  });
})();
