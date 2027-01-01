'use strict';
// A page-wide field of fine particles. The terrain and game keep their own canvas.
(() => {
  const canvas = document.getElementById('ambient');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: -1000, y: -1000 };
  const motes = [], sparks = [], rings = [];
  let width = 1, height = 1, time = 0, last = 0, raf = 0;
  let paused = reduced.matches, measured = false, zones = [];
  let pageRects = [], lastScroll = -Infinity, offset = NaN, scrollEnd = 0;
  const refreshZones = () => {
    offset = scrollY;
    zones = pageRects.filter(r => r.bottom > offset && r.top < offset + height)
      .map(r => ({...r, top:r.top-offset, bottom:r.bottom-offset}));
  };
  let dark = document.documentElement.dataset.theme === 'dark';
  const rand = (a, b) => a + Math.random() * (b - a);
  const blocked = (x, y) => zones.some(r => x > r.left && x < r.right && y > r.top && y < r.bottom);
  function measure() {
    // Leave the artwork and reading areas clear; particles occupy the spaces between them.
    zones = [...document.querySelectorAll('.header,.footer,.level-view,.reel-story,.narrative-play,.echo-cover,#game-lab,.cg-editor,.cg-legacy,.fox-walker,.dj-scroll,.dj-journal article,.hero h1,.hero-intro,.hero-actions,.eyebrow,.hero-footer,.section-heading,.project-image,.project-copy,.project-group-heading,.about-visual,.about-copy,.contact-main,.contact-bottom,.filters,.work-bottom,.scene-top,.scene-controls,.scene-sticker,.scene-hud,.scene-message.visible,.playground figcaption,.case-top,.case-figure,.case-sidebar,.case-intro,.case-facts,.case-cards,.case-section h2,.case-lead,.case-flow,.case-code,.case-table-wrap,.case-resources,.case-next')]
      .map(el => el.getBoundingClientRect())
      .filter(r => r.width && r.height);
    pageRects = zones.map(r => ({left:r.left-7, top:r.top+scrollY-5, right:r.right+7, bottom:r.bottom+scrollY+5}));
    refreshZones();
    measured = true;
  }
  function resize() {
    width = innerWidth; height = innerHeight;
    // Fine dust sits behind the artwork. Keep its backing store near 2 MP.
    const dpr = Math.min(devicePixelRatio || 1, 1.25, Math.sqrt(2100000 / (width * height)));
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    motes.length = 0;
    const count = Math.min(width < 600 ? 56 : 128, Math.round(width * height / 7200));
    for (let i = 0; i < count; i++) motes.push({ x:rand(0,width), y:rand(0,height), phase:rand(0,Math.PI*2), speed:rand(6,16), radius:i%5===0 ? rand(2.1,3.1) : rand(.9,1.8), accent:i%5===0 });
    measured = false; paint();
  }
  function dot(x, y, radius, alpha, accent = false) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = dark ? (accent ? '#ffda86' : '#9bcfb9') : (accent ? '#95652d' : '#527764');
    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
  }
  function emit(x, y, count = 12, power = 1) {
    if (paused || reduced.matches) return;
    for (let i = 0; i < count; i++) {
      const a = rand(0,Math.PI*2), speed = rand(9,40)*power, life = rand(.5,1.2);
      sparks.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life,total:life,radius:rand(.6,1.3)});
    }
    if (sparks.length > 100) sparks.splice(0,sparks.length-100);
  }
  const orbs = [...document.querySelectorAll('[data-orbit]')].map(node => {
    const [rx, ry, period, phase] = node.dataset.orbit.split(' ').map(Number);
    return {node, rx, ry, period, phase};
  });
  const walker = document.querySelector('.fox-walker');
  const foxTrack = walker?.parentElement;
  let foxInView = false;
  if(foxTrack)new IntersectionObserver(([e])=>{foxInView=e.isIntersecting},{rootMargin:'60px'}).observe(foxTrack);
  const legs = walker ? [...walker.querySelectorAll('[data-leg]')] : [];
  const foxBody = walker?.querySelector('.fox-form');
  const foxHead = walker?.querySelector('.fox-head');
  const foxTail = walker?.querySelector('.fox-tail');
  const foxDrawing = walker?.querySelector('svg');
  let foxTravel = 0, foxScale = 1, foxClock = 0, foxHover = false;
  function foxHeld() {
    return walker && (foxHover || walker.matches(':focus-visible') ||
      walker.getAttribute('aria-expanded') === 'true' ||
      ['listen','talk'].includes(walker.dataset.foxState));
  }
  walker?.addEventListener('pointerenter', e => { foxHover = e.pointerType !== 'touch'; });
  walker?.addEventListener('pointerleave', () => { foxHover = false; });
  walker?.addEventListener('pointercancel', () => { foxHover = false; });
  if (foxTrack) new ResizeObserver(() => {
    foxTravel = foxTrack.clientWidth - walker.clientWidth;
    foxScale = walker.clientWidth / 106;
  }).observe(foxTrack);
  const rails = document.querySelector('.page-rails');
  const riders = rails ? [...rails.querySelectorAll('.rail-rider')] : [];
  let railTop = 0, railHeight = 0, riderWidth = 0, railWidth = 0, railInset = 0, railsWidth = 0;
  function sizeRails(){
    if (!riders.length) return;
    const r = rails.getBoundingClientRect(), track = getComputedStyle(rails,'::before');
    railTop = r.top + scrollY; railHeight = r.height; railsWidth = r.width;
    riderWidth = riders[0].clientWidth || 36;
    railWidth = parseFloat(track.width); railInset = parseFloat(track.left);
  }
  if(rails){new ResizeObserver(sizeRails).observe(rails);sizeRails();}
  const railSlides = [];
  function drawRiders(){
    if(!riders.length)return;
    const top = Math.max(0, scrollY-railTop);
    const visible = Math.min(railHeight-top,innerHeight-Math.max(0,railTop-scrollY));
    if(visible<=0)return;
    riders.forEach((r,i)=>{
      // A short grip before each slide gives the children different rhythms.
      const clock=time/(i?14:12)+(i?.45:.14);
      const cycle=Math.floor(clock), phase=clock-cycle, segment=phase*3;
      // Anchor the whole slide to the page. Only choose a new grip between fades.
      if(railSlides[i]?.cycle!==cycle){
        const distance=Math.min(i?205:235,visible*.50);
        railSlides[i]={cycle,origin:top+Math.max(0,visible-distance-riderWidth*1.4)*(i?.64:.22),distance};
      }
      const slide=railSlides[i];
      const u=Math.min(1,(segment%1)/.76);
      const descent=(Math.floor(segment)+u*u*(3-2*u))/3;
      const y=slide.origin+slide.distance*descent;
      const gripY=y+riderWidth*.47;
      const wave=Math.sin(gripY/(railWidth*104/42)*Math.PI*2)*railWidth*.13;
      const axis=railInset+railWidth*.5;
      const x=i?railsWidth-railInset-railWidth*(1-32/52)-riderWidth*.24:axis+wave-riderWidth*.74;
      r.style.visibility='visible';
      r.style.opacity=String(Math.min(1,phase*30,(1-phase)*30));
      r.style.transform='translate('+x+'px,'+y+'px) rotate('+((i?-1:1)*4*Math.sin(u*Math.PI))+'deg)';
      r.querySelector('.silk').setAttribute('transform','rotate('+(-7*Math.sin(Math.PI*u))+' 24 31)');
    });
  }
  const moon=document.querySelector('.header .brand-symbol > span');
  let moonQueued=false, hop=null, cooldown=0;
  function inviteFox(){if(!paused&&!reduced.matches&&!hop&&time>=cooldown)moonQueued=true;}
  moon?.addEventListener('pointerenter',inviteFox);
  moon?.addEventListener('pointerdown',inviteFox);
  moon?.closest('a')?.addEventListener('focus',inviteFox);
  function moonVisit(){
    if(!moon||!walker)return false;
    if(hop){
      const t=hop.elapsed;
      if(t>=1.9||paused||reduced.matches){
        const refocus=document.activeElement===walker;
        foxTrack.append(walker);
        walker.style.cssText=hop.savedStyle;
        foxDrawing.style.removeProperty('scale');
        if(refocus)walker.focus({preventScroll:true});
        hop=null;cooldown=time+5;return false;
      }
      const u=Math.min(1,t/.76,(1.9-t)/.76);
      const v=u*u*(3-2*u);
      walker.style.transform='translate('+((hop.tx-hop.x)*v)+'px,'+((hop.ty-hop.y)*v-35*Math.sin(Math.PI*u))+'px)';
      foxDrawing.style.scale=String(1-.5*v);
      return true;
    }
    if(!moonQueued||paused||reduced.matches||foxHeld())return false;
    const r=walker.getBoundingClientRect(), m=moon.getBoundingClientRect(), track=foxTrack.getBoundingClientRect();
    if(m.bottom<0||m.top>=innerHeight){moonQueued=false;return false;}
    if(r.left-track.left>Math.max(38,foxTravel*.22))return false;
    moonQueued=false;
    // Carry the same button on the visit so its hit area follows the drawing.
    hop={elapsed:0,savedStyle:walker.style.cssText,x:r.left,y:r.top,tx:m.left+m.width*.55-r.width/2,ty:m.bottom-r.height};
    walker.style.cssText='position:absolute;z-index:50;left:'+(r.left+scrollX)+'px;top:'+(r.top+scrollY)+'px;width:'+r.width+'px;bottom:auto';
    document.body.append(walker);
    return true;
  }
  function drawAlmanac() {
    drawRiders();
    for (const {node, rx, ry, period, phase} of orbs) {
      const angle = time * 2 * Math.PI / period + phase;
      node.setAttribute('cx', rx * Math.cos(angle));
      node.setAttribute('cy', ry * Math.sin(angle));
    }
    if (!walker || !foxTravel || !foxScale || (!foxInView && !hop)) return;
    // Distances are measured at the centre of the fox; the stone is at track centre.
    const halfTrip = 16;
    if(moonVisit())return;
    const legTime = foxClock % halfTrip;
    const returning = Math.floor(foxClock / halfTrip) % 2 === 1;
    const middle = foxTravel / 2;
    const clearance = Math.min(middle * .75, 66 * foxScale);
    const ease = u => u*u*(3-2*u);
    const clamp01 = u => Math.max(0, Math.min(1, u));
    const approach = clamp01(legTime / 6);
    const cross = clamp01((legTime - 7) / 1.45);
    const depart = clamp01((legTime - 8.45) / 6.05);
    const distance = (middle-clearance)*(ease(approach)+ease(depart)) + 2*clearance*ease(cross);
    const arc = Math.sin(Math.PI*cross);
    const look = legTime>=6 && legTime<7 ? Math.sin(Math.PI*(legTime-6)) : 0;
    const lift = 22*foxScale*arc;
    walker.style.transform = 'translate('+(returning ? foxTravel-distance : distance)+'px,'+(-lift)+'px)';
    const turn = clamp01((legTime-14.5)/1.5);
    const facing = (returning ? -1 : 1) * (turn < .5 ? 1 : -1);
    const tuck = Math.sin(Math.PI * turn);
    foxDrawing.style.transform = 'translateY('+(1.4*tuck)+'px) scaleX('+facing+') rotate('+(-3*tuck)+'deg)';
    const stride = distance / (32*foxScale);
    const weight = Math.min(1,8*(approach*(1-approach)+depart*(1-depart))) + .35*arc;
    for (const leg of legs) {
      const beat = (stride + Number(leg.dataset.leg)) % 1;
      const planted = beat < 0.6;
      const sweep = planted ? 14-28*beat/0.6 : -14+28*(beat-0.6)/0.4;
      const lift = planted ? 0 : 3*Math.sin(Math.PI*(beat-0.6)/0.4);
      leg.style.transform = 'translateY('+(-lift*weight)+'px) rotate('+(-sweep*weight)+'deg)';
    }
    const beat = stride * 2 * Math.PI;
    foxBody.setAttribute('transform','translate(0 '+(-0.8*weight*Math.cos(2*beat))+')');
    foxHead.style.transform = 'rotate('+(1.8*weight*Math.sin(2*beat-.4)-4*Math.sin(Math.PI*turn)+5*look-5*arc)+'deg)';
    foxTail.style.transform = 'rotate('+(4.5*weight*Math.sin(beat-.85)+3*Math.sin(time*1.8))+'deg)';
  }
  const portrait = document.querySelector('.study-scan');
  const transfers = [];
  function drawStreak(x,y,dx,dy,color,alpha){
    const fade=ctx.createLinearGradient(x-dx,y-dy,x,y);
    fade.addColorStop(0,'transparent'); fade.addColorStop(1,color);
    ctx.globalAlpha=alpha; ctx.strokeStyle=fade; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.moveTo(x-dx,y-dy); ctx.lineTo(x,y); ctx.stroke();
    ctx.fillStyle=color; ctx.beginPath(); ctx.arc(x,y,1.8,0,Math.PI*2); ctx.fill();
  }
  function drawShower(){
    if(!orbs.length)return;
    const cycle=Math.floor(time/16), phase=time%16;
    for(let i=0;i<5;i++){
      const t=(phase-i*.48)/3.45;
      if(t<=0||t>=1)continue;
      const start=(.09+((cycle*.173+i*.117)%.53))*width;
      const x=start+t*width*.36,y=height*(.02+i*.055+t*.31);
      if(blocked(x,y))continue;
      drawStreak(x,y,width*.061,height*.053,dark?'#efd6a3':'#9a7240',Math.sin(Math.PI*t)*.88);
    }
  }
  function drawTransfers(){
    if(!transfers.length)return;
    const box=portrait.getBoundingClientRect();
    const endX=box.left+box.width*.64,endY=box.top+box.height*.48;
    for(let i=transfers.length-1;i>=0;i--){
      const flight=transfers[i], t=Math.min(1,(time-flight.start)/.85);
      const sx=flight.x-scrollX,sy=flight.y-scrollY;
      const x=sx+(endX-sx)*t,y=sy+(endY-sy)*t-48*Math.sin(Math.PI*t);
      drawStreak(x,y,(endX-sx)*.065,(endY-sy-48*Math.PI*Math.cos(Math.PI*t))*.065,dark?'#cde6ba':'#63855c',.9);
      if(t>=1){
        transfers.splice(i,1);emit(endX,endY,9,.55);
        portrait.animate([{filter:'brightness(1.32)'},{filter:'brightness(1)'}],{duration:560});
      }
    }
  }
  function paint() {
    if (!reduced.matches) {
      if (!measured) measure();
      else if (offset !== scrollY) refreshZones();
    }
    drawAlmanac();
    ctx.clearRect(0,0,width,height);
    if (reduced.matches) return;
    if(!paused){drawShower();drawTransfers();paintSky();}
    for (const p of motes) {
      if (blocked(p.x,p.y)) continue;
      const near = Math.max(0,1-Math.hypot(p.x-pointer.x,p.y-pointer.y)/170);
      const alpha = (dark?.54:.44)+(.19+.12*near)*(.5+.5*Math.sin(time*.65+p.phase));
      if (dark && p.accent) {
        const glow = ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,7);
        glow.addColorStop(0,'#ffda862e'); glow.addColorStop(1,'#ffda8600');
        ctx.globalAlpha = 1; ctx.fillStyle = glow; ctx.fillRect(p.x-7,p.y-7,14,14);
      }
      if (p.accent) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = dark ? '#ffdb90' : '#a16f32';
        ctx.beginPath();
        const r = p.radius * 1.55;
        ctx.moveTo(p.x, p.y-r);
        ctx.quadraticCurveTo(p.x+r*.18,p.y-r*.18,p.x+r,p.y);
        ctx.quadraticCurveTo(p.x+r*.18,p.y+r*.18,p.x,p.y+r);
        ctx.quadraticCurveTo(p.x-r*.18,p.y+r*.18,p.x-r,p.y);
        ctx.quadraticCurveTo(p.x-r*.18,p.y-r*.18,p.x,p.y-r);
        ctx.fill();
      } else dot(p.x,p.y,p.radius,alpha);
      if (near > .2 && Math.hypot(p.x-pointer.x,p.y-pointer.y) < 100 && !blocked(pointer.x,pointer.y)) {
        ctx.globalAlpha = near * (dark?.12:.09); ctx.strokeStyle = dark ? '#c1f66b' : '#6c8654'; ctx.lineWidth = .65;
        ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(pointer.x,pointer.y); ctx.stroke();
      }
    }
    for (const p of sparks) if (!blocked(p.x,p.y)) dot(p.x,p.y,p.radius,(p.life/p.total)*.6,true);
    for (const r of rings) {
      ctx.globalAlpha = Math.max(0,r.life)*.2; ctx.strokeStyle = dark ? '#c1f66b' : '#73974c'; ctx.lineWidth = .75;
      ctx.beginPath(); ctx.arc(r.x,r.y,8+(1-r.life)*30,0,Math.PI*2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  function update(dt) {
    time += dt;
    if (walker && !foxHeld()) {
      if (hop) hop.elapsed += dt;
      else foxClock += dt;
    }
    for (const p of motes) {
      p.x += Math.sin(time*.18+p.phase)*dt*3; p.y -= p.speed*dt*.6;
      const dx=p.x-pointer.x,dy=p.y-pointer.y,d=Math.hypot(dx,dy);
      if (d<100 && d>1) { const push=(1-d/100)*dt*14; p.x+=dx/d*push; p.y+=dy/d*push; }
      if (p.y < -8) {p.y=height+8;p.x=rand(0,width);}
      if (p.x < -8) p.x=width+8; if (p.x > width+8) p.x=-8;
    }
    for (let i=sparks.length-1;i>=0;i--) {const p=sparks[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.life<=0)sparks.splice(i,1);}
    for (let i=rings.length-1;i>=0;i--) {rings[i].life-=dt*1.5;if(rings[i].life<=0)rings.splice(i,1);}
  }
  let covered=false;
  const coverWatch=new IntersectionObserver(items=>{
    for(const item of items)if(item.target.isConnected){
      covered=item.isIntersecting;
      canvas.style.visibility=covered?'hidden':'';
      if(!covered)run();
    }
  });
  function watchPlay(){const game=document.querySelector('#campaign,#orbit-sentinel canvas');coverWatch.disconnect();covered=false;canvas.style.visibility='';if(game)coverWatch.observe(game);run()}
  window.addEventListener('portfolio-language',()=>queueMicrotask(watchPlay));
  window.addEventListener('play-surface',watchPlay);
  if(document.querySelector('#campaign,#orbit-sentinel'))watchPlay();
  function frame(now) {
    raf=0; if(covered||paused || document.hidden || reduced.matches)return;
    const elapsed=now-last;
    const interval = now-lastScroll<145 ? 100 : 1000/24;
    if(elapsed>=interval-1){update(Math.min(elapsed/1000,.1));paint();last=now;}
    raf=requestAnimationFrame(frame);
  }
  function run() {if(!raf&&!paused&&!document.hidden&&!reduced.matches){last=performance.now();raf=requestAnimationFrame(frame);}}
  const hero = document.querySelector('.hero.wrap');
  const depthPointer = matchMedia('(min-width:721px) and (hover:hover) and (pointer:fine)');
  function resetDepth() {
    if (!hero) return;
    for (const property of ['--stone-x','--stone-y','--plate-x','--plate-y']) {
      hero.style.removeProperty(property);
    }
  }
  hero?.addEventListener('pointermove', event => {
    if (paused || reduced.matches || !depthPointer.matches) return;
    const box = hero.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    hero.style.setProperty('--stone-x', (-x * 14) + 'px');
    hero.style.setProperty('--stone-y', (-y * 9) + 'px');
    hero.style.setProperty('--plate-y', (-1.8 + x * 3.4) + 'deg');
    hero.style.setProperty('--plate-x', (0.6 - y * 2.4) + 'deg');
  }, {passive:true});
  hero?.addEventListener('pointerleave', resetDepth);
  depthPointer.addEventListener('change', resetDepth);
  // A short ribbon follows the sampled cursor path. Its canvas-free overlay stays
  // above the artwork without participating in hit testing.
  const ns = 'http://www.w3.org/2000/svg';
  const comet = document.createElementNS(ns,'svg');
  comet.setAttribute('aria-hidden','true');
  comet.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9998;overflow:hidden;display:none';
  comet.innerHTML='<path data-halo opacity=".17"/><path data-ribbon/><circle data-head r="1.8"/>';
  document.body.append(comet);
  const [halo,ribbon,head]=comet.children;
  let samples=[], cometFrame=0;
  const trailLife=225;
  function clearComet(){
    samples=[];cancelAnimationFrame(cometFrame);cometFrame=0;comet.style.display='none';
  }
  function cometOutline(points,widthScale,now){
    const left=[],right=[];
    for(let i=0;i<points.length;i++){
      const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
      const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
      const life=Math.max(0,1-(now-p.t)/trailLife);
      const radius=widthScale*Math.min(i/3,1)*life*(.7+Math.min(p.speed,2.5)*.5);
      const nx=-dy/len*radius,ny=dx/len*radius;
      left.push((p.x+nx).toFixed(1)+','+(p.y+ny).toFixed(1));
      right.push((p.x-nx).toFixed(1)+','+(p.y-ny).toFixed(1));
    }
    return 'M'+left.concat(right.reverse()).join('L')+'Z';
  }
  function drawComet(now){
    samples=samples.filter(p=>now-p.t<trailLife);
    if(samples.length<2||paused||reduced.matches){clearComet();return;}
    const end=samples[samples.length-1],fade=Math.max(0,1-(now-end.t)/trailLife);
    comet.style.display='block';comet.style.opacity=String(fade);
    halo.setAttribute('fill',dark?'#92f7e5':'#25877d');
    ribbon.setAttribute('fill',dark?'#d1f6df':'#417a72');
    head.setAttribute('fill',dark?'#fff1bf':'#ae732d');
    halo.setAttribute('d',cometOutline(samples,3.2,now));
    ribbon.setAttribute('d',cometOutline(samples,1,now));
    head.setAttribute('cx',end.x);head.setAttribute('cy',end.y);
    cometFrame=requestAnimationFrame(drawComet);
  }
  // One passing object at a time, timed in visible, unpaused scene seconds.
  let visitor=null, nextVisit=rand(4,8), burst=null;
  const mouseSky=matchMedia('(any-pointer:fine)');
  const interactivePage=!!document.querySelector('#game-lab, body[data-project="mesh"], body[data-project="limbo"], body[data-project="echoes"]');
  function skySvg(content){
    const el=document.createElementNS(ns,'svg');
    el.setAttribute('aria-hidden','true');
    el.setAttribute('viewBox','-90 -90 180 180');
    el.style.cssText='position:fixed;top:-90px;left:-90px;width:180px;height:180px;pointer-events:none;z-index:9996;overflow:visible';
    el.innerHTML=content;
    document.body.append(el);
    return el;
  }
  function visitSky(){
    const gem=Math.random()<.5, dir=Math.random()<.5?-1:1;
    const body=gem
? '<path fill="#487869" stroke="#c2e5cf" stroke-width=".7" d="M0 -15L10 -3 7 6 0 15 -9 4 -10 -4Z"/><path fill="#8fc9ae" d="M0 -15L4 -3 0 15 -5 -2Z"/><path fill="#e1f8d2" d="M0 -15L-5 -2 -10 -4Z"/><path fill="#62948e" d="M0 -15L10 -3 4 -3Z"/><path fill="#acdaca" d="M10 -3L7 6 0 15 4 -3Z"/><path stroke="#fff9d9" opacity=".82" fill="none" d="M-10 -4L-5 -2 4 -3 10 -3M0 -15L-5 -2 0 15"/>'
: '<path fill="#695044" stroke="#c98c5d" stroke-width=".7" d="M-13 -3L-8 -11 2 -13 11 -7 14 2 7 11 -3 12 -11 6Z"/><path fill="#b27950" d="M-13 -3L-8 -11 2 -13 -2 -6Z"/><path fill="#846654" d="M-2 -6L2 -13 11 -7 7 -3Z"/><path fill="#463931" d="M-11 6L-3 12 7 11 14 2 2 5Z"/><path fill="#392f2c" d="M-7 0L-4 -4 0 -3 1 1 -4 3ZM4 -6L8 -7 9 -4 5 -3Z"/><path fill="none" stroke="#ecaa62" d="M-12 3L-6 7 -2 6 2 10M13 2L8 3 5 7"/>';
    const tail=gem?'<path fill="none" stroke="#a2cfb4" opacity=".48" stroke-width=".8" d="M-7 -1 Q-30 -4 -61 1M-9 2 Q-25 1 -39 5"/>':
    '<path fill="#d8823940" d="M-5 -9Q-26 -6 -72 3Q-30 1 -6 9Z"/><path fill="#f6ad5e88" d="M-8 -5L-45 2 -7 5Z"/>'+Array.from({length:17},(_,i)=>'<circle fill="#ffc071" opacity="'+rand(.23,.8)+'" cx="'+(-11-i*3.8)+'" cy="'+rand(-7,7)+'" r="'+rand(.4,1.4)+'"/>').join('');
    const el=skySvg('<g>'+tail+'</g><g>'+body+'</g>');
    if(interactivePage)el.style.transition='opacity 160ms ease';
    const core=el.lastElementChild;
    core.style.filter=gem?'drop-shadow(0 0 5px #91e2b980)':'drop-shadow(0 0 3px #df9e65)';
    visitor={el,gem,dir,start:time,duration:rand(10,13),y0:rand(.14,.42),drop:rand(.13,.27),x:0,y:0};
  }
  function paintSky(){
    if(!mouseSky.matches)return;
    if(!visitor&&time>=nextVisit)visitSky();
    if(visitor){
      const v=visitor,t=(time-v.start)/v.duration;
      v.x=v.dir===1?-30+t*(width+60):width+30-t*(width+60);
      v.y=height*(v.y0+v.drop*t*t);
      if(interactivePage){
        v.behind=blocked(v.x,v.y)||blocked(v.x+18,v.y)||blocked(v.x-18,v.y);
        v.el.style.opacity=v.behind?'.1':'1';
      }
      v.el.style.transform='translate('+v.x+'px,'+v.y+'px)';
      const angle=Math.atan2(height*2*v.drop*t,v.dir*(width+60))*180/Math.PI;
      v.el.firstElementChild.setAttribute('transform','rotate('+angle+')');
      v.el.lastElementChild.setAttribute('transform','rotate('+(v.dir*t*(v.gem?135:315))+') scale('+(v.gem?1.1:1)+')');
      if(t>=1){v.el.remove();visitor=null;nextVisit=time+rand(10,18);}
    }
    if(!burst)return;
    const t=time-burst.start;
    if(t>1.35){burst.el.remove();burst=null;return;}
    for(const p of burst.parts){
      const travel=(1-Math.exp(-2*t))/2;
      const x=p.vx*travel,y=p.vy*travel+28*t*t;
      p.el.setAttribute('transform','translate('+x+' '+y+') rotate('+(p.angle+t*p.spin)+')');
      p.el.style.opacity=String(Math.max(0,1-t/p.life));
    }
  }
  function sliceSky(a,x,y){
    const v=visitor;
    if(!v||v.behind)return;
    const dx=x-a.x,dy=y-a.y,length=dx*dx+dy*dy;
    if(length<4)return;
    const along=Math.max(0,Math.min(1,((v.x-a.x)*dx+(v.y-a.y)*dy)/length));
    if(Math.hypot(v.x-a.x-along*dx,v.y-a.y-along*dy)>(v.gem?32:20))return;
    v.el.remove();visitor=null;nextVisit=time+rand(10,18);
    const parts=[],colors=v.gem?['#95e8ce','#ecd4a2','#c0b0e5']:['#e8b06e','#f5ddac','#c88969'];
    const count=v.gem?17:21, el=skySvg('');
    el.style.transform='translate('+v.x+'px,'+v.y+'px)';
    const normal=Math.atan2(dy,dx)+Math.PI/2;
    for(let i=0;i<count;i++){
      const half=!v.gem&&i<2;
      const angle=half?normal+i*Math.PI:2*Math.PI*i/count+rand(-.06,.06);
      const speed=half?85:(i%2?rand(68,100):rand(121,157));
      const path=document.createElementNS(ns,'path');
      path.setAttribute('d',half?'M-8 -6 3 -8 8 0 -6 4Z':v.gem?'M-5 0 0 -2 4 0 -1 2Z':'M-2 0 0 -1.5 2 1Z');
      path.setAttribute('fill',half?'#ba886a':colors[i%3]);el.append(path);
      parts.push({el:path,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-10,angle:angle*180/Math.PI,spin:half?110:rand(-210,210),life:rand(.75,1.35)});
    }
    burst={el,parts,start:time};
  }
  function trackComet(e){
    if(paused||reduced.matches||document.hidden||e.pointerType!=='mouse'){clearComet();return;}
    const now=performance.now(),p=samples[samples.length-1],x=e.clientX,y=e.clientY;
    const distance=p?Math.hypot(x-p.x,y-p.y):0;
    if(p&&distance<1)return;
    if(p&&(now-p.t>130||distance>Math.max(240,innerWidth*.32)))samples=[];
    if(samples.length&&p)sliceSky(p,x,y);
    samples.push({x,y,t:now,speed:p?distance/Math.max(4,now-p.t):0});
    if(samples.length>48)samples.shift();
    if(samples.length>1&&!cometFrame)cometFrame=requestAnimationFrame(drawComet);
  }
  function motion(value) {
    if (value) {resetDepth();clearComet();visitor?.el.remove();burst?.el.remove();visitor=null;burst=null;nextVisit=time+rand(4,8);}
    paused=value;measured=false;canvas.dataset.motion=paused?'paused':'running';
    if(paused&&raf){cancelAnimationFrame(raf);raf=0;}
    paint();run();
  }
  window.addEventListener('pointermove',e=>{
    trackComet(e);
    if(e.pointerType==='touch')return;
    pointer.x=e.clientX;pointer.y=e.clientY;

  },{passive:true});
  document.addEventListener('pointerleave',()=>{clearComet();pointer.x=-1000;pointer.y=-1000;});
  window.addEventListener('pointerdown',e=>{
    if(e.button!==0||!(e.target instanceof Element)||e.target.closest('#world'))return;
    emit(e.clientX,e.clientY,10,.8);
    if(!paused&&!reduced.matches&&!blocked(e.clientX,e.clientY))rings.push({x:e.clientX,y:e.clientY,life:1});
  },{passive:true});
  window.addEventListener('world-collect',e=>{
    emit(e.detail.x,e.detail.y,24,1.4);
    if(portrait&&!paused&&!reduced.matches)transfers.push({x:e.detail.x+scrollX,y:e.detail.y+scrollY,start:time});
  });
  window.addEventListener('world-touch',e=>emit(e.detail.x,e.detail.y,12,.8));
  window.addEventListener('portfolio-motion',e=>motion(e.detail.paused));
  window.addEventListener('portfolio-theme',()=>{dark=document.documentElement.dataset.theme==='dark';paint();});
  window.addEventListener('portfolio-language',()=>{measured=false;if(paused)paint();});
  window.addEventListener('scroll',()=>{
    if(reduced.matches)return;
    // Use cached document coordinates while scrolling. Recheck sticky and
    // animated elements once after the viewport settles.
    lastScroll=performance.now();
    clearTimeout(scrollEnd);
    scrollEnd=setTimeout(()=>{measured=false;if(paused)paint()},155);
  },{passive:true});
  window.addEventListener('resize',resize);
  window.addEventListener('blur',()=>{clearComet();pointer.x=-1000;pointer.y=-1000;});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){clearComet();if(raf)cancelAnimationFrame(raf);raf=0;}else run();});
  reduced.addEventListener('change',()=>motion(reduced.matches));
  const content=document.getElementById('project-grid')||document.getElementById('case-app');
  if(content){new MutationObserver(()=>{measured=false;}).observe(content,{childList:true});new ResizeObserver(()=>{measured=false;}).observe(content);}
  new ResizeObserver(()=>{measured=false}).observe(document.body);
  resize();motion(paused);
})();
